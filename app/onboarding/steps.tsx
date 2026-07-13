"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui";

const STEPS = [
  {
    title: (firstName: string | null) =>
      firstName ? `Welcome, ${firstName}.` : "Welcome.",
    body: (
      <>
        <p>
          Recal helps you understand your own medical records, keep a
          timestamped log of your symptoms, and put what happened at each
          visit in writing.
        </p>
        <p>
          If you have ever left an appointment feeling unheard, this is a
          place to get it documented. Your experience counts, and a clear
          record makes it harder to overlook.
        </p>
      </>
    ),
  },
  {
    title: () => "What Recal is not",
    body: (
      <>
        <p>
          Recal does not diagnose, treat, or prescribe. It never tells you
          that something is wrong — only what may be worth asking your care
          team about, and how to ask it.
        </p>
        <p>
          Recal provides information to discuss with your care team. It is
          not medical advice, diagnosis, or treatment. In an emergency, call
          your local emergency number.
        </p>
      </>
    ),
  },
  {
    title: () => "Your data stays yours",
    body: (
      <>
        <p>
          Your records and symptom log are visible only to you. We store the
          minimum needed to run the app, we do not run analytics on your
          health data, and there are no third-party trackers on your pages.
        </p>
        <p>
          You can permanently delete any record — or your whole account —
          from Settings at any time. Deleted means deleted.
        </p>
      </>
    ),
  },
];

export function OnboardingSteps({ firstName }: { firstName: string | null }) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const current = STEPS[step];
  const isLast = step === STEPS.length - 1;

  return (
    <div className="mt-10">
      <p className="text-sm text-ink-faint">
        {step + 1} of {STEPS.length}
      </p>
      <h1 className="mt-2 text-xl font-semibold text-ink">
        {current.title(firstName)}
      </h1>
      <div className="mt-4 flex flex-col gap-4 text-base text-ink-soft">
        {current.body}
      </div>
      <div className="mt-8 flex items-center gap-4">
        <Button
          onClick={() => {
            if (isLast) {
              router.push("/log");
              router.refresh();
            } else {
              setStep(step + 1);
            }
          }}
        >
          {isLast ? "Start with your symptom log" : "Continue"}
        </Button>
        {step > 0 ? (
          <button
            type="button"
            onClick={() => setStep(step - 1)}
            className="min-h-11 text-base text-ink-soft underline underline-offset-4"
          >
            Back
          </button>
        ) : null}
      </div>
    </div>
  );
}
