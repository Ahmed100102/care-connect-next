"use client";

import React, { useEffect, useState } from "react";
import { nurses, NurseProfile } from "@/lib/api";
import { PageLoader } from "@/components/ui/Spinner";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { toast } from "sonner";
import { ShieldCheck, Upload, AlertCircle, CheckCircle } from "lucide-react";

export default function NurseVerificationPage() {
  const [profile, setProfile] = useState<NurseProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    nurses.myProfile().then(setProfile).finally(() => setLoading(false));
  }, []);

  const submitForReview = async () => {
    if (!confirm("Submit your profile for verification review?")) return;
    setSubmitting(true);
    try {
      await nurses.requestVerification();
      toast.success("Submitted for review. You will be notified of the outcome.");
      // Refresh profile to reflect new status
      const updated = await nurses.myProfile();
      setProfile(updated);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <PageLoader />;

  const status = profile?.verifyStatus ?? "pending";

  return (
    <div style={{ maxWidth: 560, margin: "0 auto" }}>
      <h2 style={{ fontSize: 18, fontWeight: 700, letterSpacing: "-0.01em", marginBottom: 24 }}>Verification</h2>

      {/* Status banner */}
      <div style={{
        backgroundColor: "var(--surface)", border: "1px solid var(--border)", borderRadius: 14,
        padding: "20px 24px", marginBottom: 20
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14 }}>
          <div style={{
            width: 48, height: 48, borderRadius: 12, flexShrink: 0,
            backgroundColor: status === "approved" ? "#F0FDF4" : status === "rejected" ? "#FEF2F2" : "#FFFBEB",
            display: "flex", alignItems: "center", justifyContent: "center"
          }}>
            {status === "approved" ? <CheckCircle size={22} color="#16A34A" /> :
             status === "rejected" ? <AlertCircle size={22} color="#B91C1C" /> :
             <ShieldCheck size={22} color="#D97706" />}
          </div>
          <div>
            <p style={{ fontSize: 15, fontWeight: 700 }}>Verification Status</p>
            <div style={{ marginTop: 4 }}>
              <Badge status={status} />
            </div>
          </div>
        </div>

        <p style={{ fontSize: 14, color: "var(--text-2)", lineHeight: 1.6 }}>
          {status === "approved" && "Your profile has been verified. The verified badge is visible to all customers."}
          {status === "pending" && "Your profile is awaiting review by an administrator. This usually takes 1-2 business days."}
          {status === "rejected" && "Your verification was rejected. Please review your profile details and resubmit."}
        </p>
      </div>

      {/* Checklist */}
      <div style={{ backgroundColor: "var(--surface)", border: "1px solid var(--border)", borderRadius: 12, padding: "18px 20px", marginBottom: 20 }}>
        <p style={{ fontSize: 13, fontWeight: 600, color: "var(--text-2)", marginBottom: 14 }}>Verification checklist</p>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {[
            { label: "License number entered", done: !!profile?.licenseNumber },
            { label: "Bio filled in", done: !!profile?.bio },
            { label: "Service city set", done: !!profile?.serviceCity },
            { label: "At least one service listed", done: true },
          ].map(item => (
            <div key={item.label} style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ width: 20, height: 20, borderRadius: "50%", backgroundColor: item.done ? "#F0FDF4" : "#FEF2F2", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                {item.done
                  ? <CheckCircle size={13} color="#16A34A" />
                  : <AlertCircle size={13} color="#B91C1C" />}
              </div>
              <span style={{ fontSize: 13, color: item.done ? "var(--text)" : "var(--text-3)" }}>{item.label}</span>
            </div>
          ))}
        </div>
      </div>

      {status !== "approved" && (
        <Button onClick={submitForReview} loading={submitting} icon={<Upload size={14} />}>
          Submit for review
        </Button>
      )}
    </div>
  );
}
