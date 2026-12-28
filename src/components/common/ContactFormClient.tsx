"use client";

import { useState } from "react";
import { toast } from "sonner";
import { submitContactEnquiryAction } from "@/actions/orders";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function ContactFormClient() {
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    subject: "",
    message: "",
  });
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await submitContactEnquiryAction(form);
      if (res.success) {
        toast.success(res.message || "Enquiry sent!");
        setForm({ name: "", phone: "", email: "", subject: "", message: "" });
      } else {
        toast.error(res.error || "Could not send message.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="luxury-surface p-6 sm:p-8 space-y-4">
      <h2 className="font-serif text-2xl font-semibold text-gold">
        Send Us a Message
      </h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="c-name">Full Name *</Label>
          <Input
            id="c-name"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="c-phone">Mobile Number *</Label>
          <Input
            id="c-phone"
            required
            maxLength={10}
            value={form.phone}
            onChange={(e) =>
              setForm({ ...form, phone: e.target.value.replace(/\D/g, "") })
            }
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="c-email">Email (optional)</Label>
          <Input
            id="c-email"
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="c-subject">Subject (optional)</Label>
          <Input
            id="c-subject"
            value={form.subject}
            onChange={(e) => setForm({ ...form, subject: e.target.value })}
            placeholder="Product enquiry, bulk order, etc."
          />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="c-msg">Message *</Label>
          <Textarea
            id="c-msg"
            required
            rows={5}
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
            placeholder="How can we help you?"
          />
        </div>
      </div>
      <Button type="submit" size="lg" disabled={submitting}>
        {submitting ? "Sending..." : "Submit Enquiry"}
      </Button>
    </form>
  );
}
