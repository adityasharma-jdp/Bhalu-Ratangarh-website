import React, { useState } from 'react';
import { Send, CheckCircle2, AlertTriangle, Upload, ShieldCheck, Instagram } from 'lucide-react';
import {
  isBackendConfigured,
  submitVillageForm,
  SubmissionKind,
  SubmissionResult,
  validateAttachment,
} from '../../services/submissionService';
import { SOCIAL_CONFIG } from '../../config/social';

interface CommunitySubmissionFormProps {
  defaultKind?: SubmissionKind;
  showPhotoUpload?: boolean;
  heading?: string;
}

const SUBMISSION_KINDS: { value: SubmissionKind; label: string }[] = [
  { value: 'new-place', label: 'Suggest a New Place' },
  { value: 'photo-submission', label: 'Submit a Village Photograph' },
  { value: 'village-info', label: 'Share Village Information' },
  { value: 'correction', label: 'Suggest Corrections' },
  { value: 'collaboration', label: 'Collaborate With Us' },
  { value: 'contact', label: 'General Contact Message' },
];

const CATEGORIES = [
  'Local Shop',
  'Temple / Religious Place',
  'Village Area / Nagar',
  'Government / Public Institution',
  'Village History / Culture',
  'Photograph / Video',
  'General Inquiry',
];

export function CommunitySubmissionForm({
  defaultKind = 'new-place',
  showPhotoUpload = true,
  heading = 'Submit Village Information',
}: CommunitySubmissionFormProps) {
  const [kind, setKind] = useState<SubmissionKind>(defaultKind);
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [placeName, setPlaceName] = useState('');
  const [description, setDescription] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [attachment, setAttachment] = useState<File | null>(null);

  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<SubmissionResult | null>(null);

  const backendReady = isBackendConfigured();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    const validationError = validateAttachment(file);
    if (validationError) {
      setError(validationError);
      setAttachment(null);
      e.target.value = '';
      return;
    }
    setError(null);
    setAttachment(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setResult(null);

    if (name.trim().length < 2) {
      setError('Please enter your full name (at least 2 characters).');
      return;
    }
    if (contact.trim().length < 3) {
      setError('Please enter valid contact information (Instagram handle, phone, or email).');
      return;
    }
    if (description.trim().length < 10) {
      setError('Please provide a clear description (at least 10 characters).');
      return;
    }

    const fileErr = validateAttachment(attachment);
    if (fileErr) {
      setError(fileErr);
      return;
    }

    setSubmitting(true);
    try {
      const response = await submitVillageForm({
        kind,
        name: name.trim(),
        contact: contact.trim(),
        category,
        placeName: placeName.trim() || undefined,
        description: description.trim(),
        attachmentFile: attachment,
        attachmentName: attachment?.name,
        attachmentSize: attachment?.size,
        attachmentType: attachment?.type,
        honeypot,
      });
      setResult(response);
      setName('');
      setContact('');
      setPlaceName('');
      setDescription('');
      setAttachment(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit form right now.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="folk-card rounded-3xl p-6 sm:p-8">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-display text-2xl font-bold text-[#702B32]">{heading}</h3>
          <p className="mt-1 text-sm text-[#30251F]/80">
            Help keep Bhalu Ratangarh’s directory accurate and authentic.
          </p>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
            backendReady
              ? 'bg-[#77805B]/15 text-[#4D5538]'
              : 'bg-[#D9A441]/25 text-[#702B32]'
          }`}
        >
          <ShieldCheck className="h-3.5 w-3.5" />
          {backendReady ? 'Live Supabase Storage Connected' : 'Demo Mode (Local Browser Preview)'}
        </span>
      </div>

      {!backendReady && (
        <div className="mb-5 rounded-2xl border border-[#D9A441] bg-[#FFF7E8] p-4 text-xs leading-relaxed text-[#30251F]">
          <strong className="text-[#702B32]">Transparent Notice:</strong> Remote backend credentials (
          <code>VITE_SUPABASE_URL</code> / <code>VITE_SUPABASE_ANON_KEY</code>) are not configured in this deployment. Submissions made here are validated and saved only to your local browser preview—never falsely reported as saved to a server. For immediate delivery to our team, please send via{' '}
          <a
            href={SOCIAL_CONFIG.instagram.dmUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="font-bold text-[#702B32] underline"
          >
            Instagram DM ({SOCIAL_CONFIG.instagram.handle})
          </a>
          .
        </div>
      )}

      {error && (
        <div role="alert" className="mb-5 flex items-start gap-2.5 rounded-xl border border-[#B85C38] bg-[#B85C38]/10 p-3.5 text-sm text-[#702B32]">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {result && (
        <div role="status" className="mb-5 rounded-xl border border-[#77805B] bg-[#77805B]/10 p-4 text-sm text-[#30251F]">
          <div className="flex items-center gap-2 font-bold text-[#4D5538]">
            <CheckCircle2 className="h-4 w-4" />
            Submission Recorded (Ref: {result.referenceId})
          </div>
          <p className="mt-1 text-xs leading-relaxed">{result.message}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {/* Anti-spam honeypot (hidden from human visitors) */}
        <div className="hidden" aria-hidden="true">
          <label htmlFor="website-hp">Leave this field blank</label>
          <input
            id="website-hp"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="sub-kind" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#702B32]">
              Contribution Type *
            </label>
            <select
              id="sub-kind"
              value={kind}
              onChange={(e) => setKind(e.target.value as SubmissionKind)}
              className="w-full rounded-xl border border-[#DFC89F] bg-[#FFFDF8] px-3.5 py-2.5 text-sm text-[#30251F] focus:border-[#702B32] focus:outline-none"
            >
              {SUBMISSION_KINDS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="sub-category" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#702B32]">
              Category *
            </label>
            <select
              id="sub-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-xl border border-[#DFC89F] bg-[#FFFDF8] px-3.5 py-2.5 text-sm text-[#30251F] focus:border-[#702B32] focus:outline-none"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="sub-name" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#702B32]">
              Your Name *
            </label>
            <input
              id="sub-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Ramesh Kumar"
              className="w-full rounded-xl border border-[#DFC89F] bg-[#FFFDF8] px-3.5 py-2.5 text-sm text-[#30251F] focus:border-[#702B32] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="sub-contact" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#702B32]">
              Contact Info (Phone / Instagram / Email) *
            </label>
            <input
              id="sub-contact"
              type="text"
              required
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              placeholder="@username or phone"
              className="w-full rounded-xl border border-[#DFC89F] bg-[#FFFDF8] px-3.5 py-2.5 text-sm text-[#30251F] focus:border-[#702B32] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label htmlFor="sub-place" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#702B32]">
            Place / Topic Name (Optional)
          </label>
          <input
            id="sub-place"
            type="text"
            value={placeName}
            onChange={(e) => setPlaceName(e.target.value)}
            placeholder="e.g., Shop name, Temple, Dhani, or GPS location note"
            className="w-full rounded-xl border border-[#DFC89F] bg-[#FFFDF8] px-3.5 py-2.5 text-sm text-[#30251F] focus:border-[#702B32] focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="sub-desc" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#702B32]">
            Description / Details *
          </label>
          <textarea
            id="sub-desc"
            rows={4}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Share verified details, landmark directions, GPS coordinates, or correction notes..."
            className="w-full rounded-xl border border-[#DFC89F] bg-[#FFFDF8] px-3.5 py-2.5 text-sm text-[#30251F] focus:border-[#702B32] focus:outline-none"
          />
        </div>

        {showPhotoUpload && (
          <div>
            <label htmlFor="sub-file" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#702B32]">
              Photo Upload (Optional • JPG, PNG, WebP • Max 5MB)
            </label>
            <label
              htmlFor="sub-file"
              className="flex cursor-pointer items-center justify-between rounded-xl border border-dashed border-[#B85C38] bg-[#FFF7E8] px-4 py-3 text-xs text-[#30251F] transition hover:bg-[#EAD8B5]/40"
            >
              <span className="flex items-center gap-2">
                <Upload className="h-4 w-4 text-[#B85C38]" />
                {attachment ? `${attachment.name} (${Math.round(attachment.size / 1024)} KB)` : 'Choose an authentic village photograph'}
              </span>
              <span className="font-semibold text-[#702B32]">Browse</span>
              <input
                id="sub-file"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileChange}
                className="sr-only"
              />
            </label>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 rounded-xl bg-[#702B32] px-6 py-3 text-sm font-semibold text-[#FFF7E8] shadow transition hover:bg-[#5B2127] disabled:opacity-60"
          >
            <Send className="h-4 w-4 text-[#D9A441]" />
            {submitting ? 'Submitting...' : 'Submit Contribution'}
          </button>

          <a
            href={SOCIAL_CONFIG.instagram.dmUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl border border-[#702B32]/40 bg-[#FFF7E8] px-4 py-3 text-sm font-semibold text-[#702B32] transition hover:bg-[#EAD8B5]"
          >
            <Instagram className="h-4 w-4" />
            Or Send Directly on Instagram DM
          </a>
        </div>
      </form>
    </div>
  );
}
