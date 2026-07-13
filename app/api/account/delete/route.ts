import { NextResponse } from "next/server";
import { createClient, createServiceClient } from "@/lib/supabase/server";

export const maxDuration = 120;

/**
 * True, permanent account deletion:
 * 1. Verify the caller's session.
 * 2. Delete every stored file in both buckets under the user's folder.
 * 3. Delete the auth user — all table rows cascade via foreign keys.
 * Uses the service-role client only after the user is authenticated, and
 * only against the authenticated user's own id.
 */
export async function POST() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }

  const service = createServiceClient();

  for (const bucket of ["records", "symptom-photos"]) {
    // List and remove everything under the user's folder.
    const { data: files, error: listError } = await service.storage
      .from(bucket)
      .list(user.id, { limit: 1000 });
    if (listError) {
      return NextResponse.json(
        { error: "Couldn't clear stored files. Nothing was deleted — please try again." },
        { status: 500 }
      );
    }
    if (files && files.length > 0) {
      const paths = files.map((f) => `${user.id}/${f.name}`);
      const { error: removeError } = await service.storage.from(bucket).remove(paths);
      if (removeError) {
        return NextResponse.json(
          { error: "Couldn't clear stored files. Please try again." },
          { status: 500 }
        );
      }
    }
  }

  const { error: deleteError } = await service.auth.admin.deleteUser(user.id);
  if (deleteError) {
    return NextResponse.json(
      { error: "The account couldn't be deleted. Please try again." },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true });
}
