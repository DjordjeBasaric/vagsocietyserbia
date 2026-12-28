"use client";

/* eslint-disable @next/next/no-img-element */

import * as React from "react";
import { useFormStatus } from "react-dom";
import { FiCamera, FiX } from "react-icons/fi";
import {
  submitEventRegistration,
  type RegistrationActionState,
} from "@/app/actions/registration-actions";
import { useLanguage } from "@/lib/language-context";
import { t } from "@/lib/translations";

const initialState: RegistrationActionState = { ok: false, message: "" };
const initialValues = {
  fullName: "",
  email: "",
  phone: "",
  carModel: "",
  country: "",
  city: "",
  additionalInfo: "",
};

function SubmitButton({ disabled }: { disabled: boolean }) {
  const { pending } = useFormStatus();
  const { language } = useLanguage();
  return (
    <button
      type="submit"
      className="button-primary min-h-14 w-full disabled:pointer-events-none disabled:opacity-40 sm:w-auto sm:px-10"
      disabled={pending || disabled}
    >
      {pending ? t("event.form.submitting", language) : t("event.form.submit", language)}
    </button>
  );
}

const labelClass = "mb-2 block text-sm font-medium text-slate-900 dark:text-white";
const inputClass =
  "block w-full rounded-xl border border-transparent bg-neutral-100 px-4 text-base text-slate-900 transition focus:border-black focus:bg-white focus:outline-none disabled:opacity-60 dark:bg-neutral-900 dark:text-white dark:focus:border-white dark:focus:bg-black";

function Field({
  name,
  label,
  type = "text",
  autoComplete,
  disabled,
  value,
  onChange,
}: {
  name: string;
  label: string;
  type?: string;
  autoComplete?: string;
  disabled?: boolean;
  value: string;
  onChange: (nextValue: string) => void;
}) {
  return (
    <div>
      <label htmlFor={name} className={labelClass}>
        {label}
        <span className="text-red-600 dark:text-red-400"> *</span>
      </label>
      <input
        id={name}
        name={name}
        type={type}
        autoComplete={autoComplete}
        className={`${inputClass} h-13`}
        required
        disabled={disabled}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  );
}

function FormStep({
  step,
  title,
  children,
}: {
  step: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <fieldset className="border-t border-black/10 pt-8 dark:border-white/15">
      <legend className="sr-only">{title}</legend>
      <div aria-hidden className="mb-6 flex items-baseline justify-between gap-4">
        <p className="text-2xl font-semibold text-slate-900 dark:text-white">{title}</p>
        <p className="shrink-0 text-sm text-slate-500 dark:text-slate-400">{step}</p>
      </div>
      {children}
    </fieldset>
  );
}

export function RegistrationForm() {
  const { language } = useLanguage();
  const [state, formAction] = React.useActionState(
    submitEventRegistration,
    initialState
  );
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const [showSuccess, setShowSuccess] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [isCompressing, setIsCompressing] = React.useState(false);

  type PreviewImage = { id: string; url: string };
  const [previews, setPreviews] = React.useState<PreviewImage[]>([]);
  const [filesSelected, setFilesSelected] = React.useState<File[]>([]);
  const [formValues, setFormValues] = React.useState(initialValues);

  const minImages = 3;
  const maxImages = 5;
  // Vercel max request body is 4.5MB. Use 4MB total with margin for safety.
  const MAX_FILE_SIZE_MB = 2;
  const MAX_TOTAL_SIZE_MB = 4;
  const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;
  const MAX_TOTAL_SIZE_BYTES = MAX_TOTAL_SIZE_MB * 1024 * 1024;

  const [fileSizeError, setFileSizeError] = React.useState<string | null>(null);

  React.useEffect(() => {
    return () => {
      previews.forEach((item) => URL.revokeObjectURL(item.url));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  React.useEffect(() => {
    // Allow retry after an error response.
    if (!state.ok && state.message) {
      setIsSubmitting(false);
    }
    // Ceo `state`, da bi se forma otključala i kad se ista greška ponovi
  }, [state]);

  const syncInputFiles = React.useCallback((files: File[]) => {
    const input = fileInputRef.current;
    if (!input) return;
    const dt = new DataTransfer();
    files.forEach((file) => dt.items.add(file));
    input.files = dt.files;
  }, []);

  React.useEffect(() => {
    if (!state.ok) return;
    // Success: show modal and reset form for next submission.
    setShowSuccess(true);
    setIsSubmitting(false);
    setFileSizeError(null); // Clear any file size error on success

    // Clear text fields
    setFormValues(initialValues);

    // Clear files + previews
    setFilesSelected([]);
    setPreviews((prev) => {
      prev.forEach((item) => URL.revokeObjectURL(item.url));
      return [];
    });
    syncInputFiles([]);
    if (fileInputRef.current) fileInputRef.current.value = "";
    // Ceo `state`, da bi radila i druga prijava sa iste stranice
  }, [state, syncInputFiles]);

  const buildId = (file: File) => `${file.name}-${file.size}-${file.lastModified}`;
  const dedupeKey = (file: File) => `${file.name}-${file.lastModified}`;

  const compressImage = React.useCallback(async (file: File): Promise<File> => {
    // Skip unsupported/undesired types (best-effort compression)
    const type = (file.type || "").toLowerCase();
    const name = (file.name || "").toLowerCase();

    // Skip GIF/SVG (animated/vector) and anything non-image.
    if (
      type.includes("gif") ||
      type.includes("svg") ||
      name.endsWith(".gif") ||
      name.endsWith(".svg")
    ) {
      return file;
    }

    if (!type.startsWith("image/")) return file;

    // Aggressive enough to fit Vercel request limits.
    const maxDim = 1400;
    const quality = 0.72;

    try {
      const bitmap = await createImageBitmap(file);
      const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
      const targetW = Math.max(1, Math.round(bitmap.width * scale));
      const targetH = Math.max(1, Math.round(bitmap.height * scale));

      const canvas = document.createElement("canvas");
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext("2d");
      if (!ctx) return file;

      ctx.drawImage(bitmap, 0, 0, targetW, targetH);
      bitmap.close?.();

      const blob: Blob | null = await new Promise((resolve) =>
        canvas.toBlob(resolve, "image/jpeg", quality)
      );
      if (!blob) return file;

      // If compression didn't help, keep original
      if (blob.size >= file.size) return file;

      const baseName = file.name?.replace(/\.[^.]+$/, "") || "image";
      const outName =
        type === "image/jpeg" || type === "image/jpg"
          ? file.name
          : `${baseName}.jpg`;

      return new File([blob], outName, {
        type: "image/jpeg",
        lastModified: file.lastModified,
      });
    } catch {
      return file;
    }
  }, []);

  const compressImages = React.useCallback(
    async (files: File[]): Promise<File[]> => {
      if (!files.length) return [];
      const out: File[] = [];
      for (const f of files) out.push(await compressImage(f));
      return out;
    },
    [compressImage]
  );

  const isAllowedImage = React.useCallback((file: File) => {
    const type = (file.type || "").toLowerCase();
    const name = (file.name || "").toLowerCase();
    const isJpeg =
      type === "image/jpeg" ||
      type === "image/jpg" ||
      name.endsWith(".jpg") ||
      name.endsWith(".jpeg");
    const isPng = type === "image/png" || name.endsWith(".png");
    const isHeic =
      type === "image/heic" ||
      type === "image/heif" ||
      name.endsWith(".heic") ||
      name.endsWith(".heif");
    return isJpeg || isPng || isHeic;
  }, []);

  const rebuildPreviews = React.useCallback((files: File[]) => {
    setPreviews((prev) => {
      prev.forEach((item) => URL.revokeObjectURL(item.url));
      return files.map((file) => ({
        id: buildId(file),
        url: URL.createObjectURL(file),
      }));
    });
  }, []);

  const handleFilesChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const pickedOriginal = Array.from(event.target.files ?? []).filter((file) => {
      if (file.size <= 0) return false;
      return isAllowedImage(file);
    });

    // reset so selecting same file again can trigger change
    event.target.value = "";

    if (!pickedOriginal.length) return;

    setIsCompressing(true);
    setFileSizeError(null);
    try {
      // Try compression first (even if files seem large - compression might help)
      const pickedCompressed = await compressImages(pickedOriginal);

      // Allow adding more files across multiple picks.
      const nextMap = new Map<string, File>();
      for (const file of filesSelected) nextMap.set(dedupeKey(file), file);
      for (let i = 0; i < pickedCompressed.length; i++) {
        const originalKey = dedupeKey(pickedOriginal[i]!);
        nextMap.set(originalKey, pickedCompressed[i]!);
      }

      const nextFiles = Array.from(nextMap.values()).slice(0, maxImages);

      // Check individual file sizes AFTER compression
      const oversized = nextFiles.find((f) => f.size > MAX_FILE_SIZE_BYTES);
      if (oversized) {
        setFileSizeError(
          t("event.form.images.fileTooLarge", language, {
            name: oversized.name,
            max: MAX_FILE_SIZE_MB,
          })
        );
        return;
      }

      // Check total size after adding new files
      const totalSize = nextFiles.reduce((sum, f) => sum + f.size, 0);
      if (totalSize > MAX_TOTAL_SIZE_BYTES) {
        setFileSizeError(
          t("event.form.images.totalTooLarge", language, { max: MAX_TOTAL_SIZE_MB })
        );
        return;
      }

      setFilesSelected(nextFiles);
      rebuildPreviews(nextFiles);
      syncInputFiles(nextFiles);
    } finally {
      setIsCompressing(false);
    }
  };

  const removeFile = (id: string) => {
    const nextFiles = filesSelected.filter((file) => buildId(file) !== id);
    setFilesSelected(nextFiles);
    rebuildPreviews(nextFiles);
    syncInputFiles(nextFiles);
    setFileSizeError(null); // Clear error when removing files
  };

  const isImageCountValid =
    filesSelected.length >= minImages && filesSelected.length <= maxImages;

  const areRequiredFieldsFilled =
    formValues.fullName.trim().length > 0 &&
    formValues.email.trim().length > 0 &&
    formValues.phone.trim().length > 0 &&
    formValues.carModel.trim().length > 0 &&
    formValues.country.trim().length > 0 &&
    formValues.city.trim().length > 0;

  // Osiguraj da su fajlovi sinhronizovani sa input elementom
  React.useEffect(() => {
    syncInputFiles(filesSelected);
  }, [filesSelected, syncInputFiles]);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    if (isSubmitting) {
      event.preventDefault();
      return;
    }
    if (!isImageCountValid || !areRequiredFieldsFilled) {
      event.preventDefault();
      return;
    }

    // Final size check before submit
    const totalSize = filesSelected.reduce((sum, f) => sum + f.size, 0);
    if (totalSize > MAX_TOTAL_SIZE_BYTES) {
      event.preventDefault();
      setFileSizeError(
        t("event.form.images.totalTooLarge", language, { max: MAX_TOTAL_SIZE_MB })
      );
      return;
    }

    // Immediately lock to avoid double-click submits before pending flips.
    setIsSubmitting(true);
    
    // Osiguraj da su fajlovi sinhronizovani pre submit-a (dodatna provera)
    if (fileInputRef.current) {
      syncInputFiles(filesSelected);
      
      // Debug: proveri da li su fajlovi pravilno dodati
      const inputFiles = fileInputRef.current.files;
      console.log("[Form] Files in input before submit:", inputFiles?.length);
      if (inputFiles) {
        Array.from(inputFiles).forEach((file, index) => {
          console.log(`[Form] File ${index}:`, file.name, file.size);
        });
      }
    }
  };

  return (
    <form
      action={formAction}
      onSubmit={handleSubmit}
      className="space-y-12"
    >
      <input type="hidden" name="language" value={language} />

      {showSuccess ? (
        <div
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="success-title"
          aria-describedby="success-message"
          className="fixed inset-0 z-[60] m-0! grid place-items-center bg-black/60 p-6"
          onKeyDown={(event) => {
            if (event.key === "Escape") setShowSuccess(false);
          }}
        >
          <div className="w-full max-w-md rounded-3xl bg-white p-6 text-center dark:bg-neutral-900">
            <p id="success-title" className="text-lg font-medium text-slate-900 dark:text-white">
              {t("event.form.success.title", language)}
            </p>
            <p id="success-message" className="mt-2 text-base text-slate-600 dark:text-slate-300">
              {t("event.form.success.message", language)}
            </p>
            <button
              type="button"
              autoFocus
              className="button-primary mt-4 w-full"
              onClick={() => setShowSuccess(false)}
            >
              {t("event.form.success.ok", language)}
            </button>
          </div>
        </div>
      ) : null}

      {state.ok ? (
        <div className="glass-panel rounded-3xl p-6">
          <p className="section-subtitle">{t("event.form.successBanner.title", language)}</p>
          <p className="mt-2 text-base text-slate-600 dark:text-slate-300">
            {t("event.form.successBanner.message", language)}
          </p>
        </div>
      ) : null}

      <FormStep step={t("event.form.step1", language)} title={t("event.form.step1Title", language)}>
        <div className="grid gap-5">
          <Field
              name="fullName"
              autoComplete="name"
              label={t("event.form.fields.fullName", language)}
              disabled={isSubmitting}
              value={formValues.fullName}
              onChange={(fullName) => setFormValues((prev) => ({ ...prev, fullName }))}
            />
          <div className="grid gap-5 sm:grid-cols-2">
            <Field
              name="email"
              type="email"
              autoComplete="email"
              label={t("event.form.fields.email", language)}
              disabled={isSubmitting}
              value={formValues.email}
              onChange={(email) => setFormValues((prev) => ({ ...prev, email }))}
            />
            <Field
              name="phone"
              type="tel"
              autoComplete="tel"
              label={t("event.form.fields.phone", language)}
              disabled={isSubmitting}
              value={formValues.phone}
              onChange={(phone) => setFormValues((prev) => ({ ...prev, phone }))}
            />
            <Field
              name="country"
              autoComplete="country-name"
              label={t("event.form.fields.country", language)}
              disabled={isSubmitting}
              value={formValues.country}
              onChange={(country) => setFormValues((prev) => ({ ...prev, country }))}
            />
            <Field
              name="city"
              autoComplete="address-level2"
              label={t("event.form.fields.city", language)}
              disabled={isSubmitting}
              value={formValues.city}
              onChange={(city) => setFormValues((prev) => ({ ...prev, city }))}
            />
          </div>
        </div>
      </FormStep>

      <FormStep step={t("event.form.step2", language)} title={t("event.form.step2Title", language)}>
        <div className="grid gap-5">
            <Field
              name="carModel"
              autoComplete="off"
              label={t("event.form.fields.carModel", language)}
              disabled={isSubmitting}
              value={formValues.carModel}
              onChange={(carModel) => setFormValues((prev) => ({ ...prev, carModel }))}
            />
          <label className="flex min-h-13 cursor-pointer items-center justify-between gap-4 rounded-xl bg-neutral-100 px-4 dark:bg-neutral-900">
            <span className="text-base text-slate-900 dark:text-white">
              {t("event.form.fields.trailer", language)}
            </span>
            <input
              id="arrivingWithTrailer"
              type="checkbox"
              name="arrivingWithTrailer"
              className="h-6 w-6 shrink-0 cursor-pointer accent-black dark:accent-white"
              disabled={isSubmitting}
            />
          </label>
          <div>
            <label htmlFor="additionalInfo" className={labelClass}>
              {t("event.form.fields.additionalInfo", language)}
            </label>
            <textarea
              id="additionalInfo"
              name="additionalInfo"
              className={`${inputClass} h-36 py-3`}
              disabled={isSubmitting}
              value={formValues.additionalInfo}
              onChange={(event) =>
                setFormValues((prev) => ({ ...prev, additionalInfo: event.target.value }))
              }
            />
          </div>
        </div>
      </FormStep>

      <FormStep step={t("event.form.step3", language)} title={t("event.form.step3Title", language)}>
        <label className="flex min-h-48 cursor-pointer flex-col items-center justify-center rounded-2xl bg-neutral-100 px-6 py-10 text-center transition hover:bg-neutral-200 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-black dark:bg-neutral-900 dark:hover:bg-neutral-800 dark:has-focus-visible:outline-white">
          <FiCamera aria-hidden className="h-8 w-8 text-slate-900 dark:text-white" strokeWidth={1.5} />
          <span className="mt-4 text-base font-medium text-slate-900 dark:text-white">
            {t("event.form.images.add", language)}
          </span>
          <span className="mt-1 text-sm text-slate-600 dark:text-slate-300" aria-live="polite">
            {isCompressing
              ? t("event.form.images.compressing", language)
              : filesSelected.length
              ? `${filesSelected.length} / ${maxImages} ${t("event.form.images.selected", language)}`
              : t("event.form.images.formats", language, { min: minImages, max: maxImages })}
          </span>
          <input
            type="file"
            name="carImages"
            accept="image/jpeg,image/jpg,image/png,image/heic,image/heif"
            multiple
            className="sr-only"
            disabled={isSubmitting || isCompressing}
            ref={fileInputRef}
            onChange={handleFilesChange}
          />
        </label>

        <ImagePreviewGrid
          previews={previews}
          hasSelection={filesSelected.length > 0}
          submitted={false}
          canRemove={!isSubmitting}
          onRemove={removeFile}
        />

        {!isImageCountValid ? (
          <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">
            {t("event.form.images.required", language, { min: minImages, max: maxImages })}
          </p>
        ) : null}
      </FormStep>

      {fileSizeError ? <p className="feedback">{fileSizeError}</p> : null}
      {state.message ? <p className="feedback">{state.message}</p> : null}

      <div>
        <SubmitButton
          disabled={
            isSubmitting ||
            !isImageCountValid ||
            !areRequiredFieldsFilled
          }
        />
      </div>
    </form>
  );
}

function ImagePreviewGrid({
  previews,
  hasSelection,
  submitted,
  canRemove,
  onRemove,
}: {
  previews: Array<{ id: string; url: string }>;
  hasSelection: boolean;
  submitted: boolean;
  canRemove: boolean;
  onRemove: (id: string) => void;
}) {
  const { pending } = useFormStatus();
  const { language } = useLanguage();

  if (!hasSelection) return null;

  return (
    <div className="mt-4">
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
        {previews.map((item) => (
          <div
            key={item.id}
            className="relative overflow-hidden rounded-xl"
          >
            <img
              src={item.url}
              alt=""
              className="aspect-square w-full object-cover"
            />

            {canRemove && !pending ? (
              <button
                type="button"
                onClick={() => onRemove(item.id)}
                aria-label={language === "sr" ? "Ukloni fotografiju" : "Remove photo"}
                className="absolute right-1.5 top-1.5 flex h-9 w-9 items-center justify-center rounded-full bg-black/70 text-white transition hover:bg-black"
              >
                <FiX aria-hidden className="h-4 w-4" />
              </button>
            ) : null}

            {pending ? (
              <div className="absolute inset-0 grid place-items-center bg-black/30">
                <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/60 border-t-white" />
              </div>
            ) : null}

            {submitted && !pending ? (
              <div className="absolute inset-0 grid place-items-center bg-black/20">
                <span className="rounded-full bg-white/90 px-2 py-1 text-[10px] font-medium text-slate-900">
                  {language === "sr" ? "Poslato" : "Sent"}
                </span>
              </div>
            ) : null}
          </div>
        ))}
      </div>
      <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
        {pending
          ? language === "sr"
            ? "Otpremanje fotografija..."
            : "Uploading photos..."
          : language === "sr"
          ? "Fotografije su spremne za slanje."
          : "Photos are ready to send."}
      </p>
    </div>
  );
}
