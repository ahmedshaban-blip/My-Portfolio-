import { useEffect, useRef, useState, type ChangeEvent, type DragEvent } from "react";
import {
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Eye,
  FileArchive,
  FileSpreadsheet,
  FileText,
  Loader2,
  Mail,
  MapPin,
  Paperclip,
  Phone,
  Send,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { RevealOnScroll } from "@/components/animations/RevealOnScroll";
import { SectionReveal, SectionItem } from "@/components/animations/SectionReveal";
import { SectionHeading } from "@/components/SectionHeading";
import { Magnetic } from "@/components/animations/Magnetic";
import { useAnimationContext } from "@/hooks/useAnimationContext";
import { useForm, useWatch, type Control } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { cn } from "@/lib/utils";
import { contact, location, locationShort } from "@/data/profile";

const CONTACT_EMAIL = contact.email;
const NAME_MAX = 100;
const EMAIL_MAX = 254;
const MESSAGE_MAX = 2000;
const SUCCESS_DISMISS_MS = 6000;
const MAX_ATTACHMENTS = 3;
const MAX_TOTAL_BYTES = 3 * 1024 * 1024; // 3 MB total cap

const ACCEPTED_FILE_EXTENSIONS = ["pdf", "doc", "docx", "png", "jpg", "jpeg", "webp", "txt", "csv", "zip"];
const ACCEPT_ATTRIBUTE = ".pdf,.doc,.docx,.png,.jpg,.jpeg,.webp,.txt,.csv,.zip";

type AttachedFile = {
  id: string;
  file: File;
  ext: string;
  kind: "image" | "pdf" | "archive" | "sheet" | "doc";
  previewUrl?: string;
};

const formatFileSize = (bytes: number): string => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

const getFileExtension = (name: string): string =>
  name.includes(".") ? name.split(".").pop()?.toLowerCase() ?? "" : "";

const classifyFile = (file: File, ext: string): AttachedFile["kind"] => {
  if (file.type.startsWith("image/") || ["png", "jpg", "jpeg", "webp"].includes(ext)) {
    return "image";
  }
  if (ext === "pdf" || file.type === "application/pdf") return "pdf";
  if (ext === "zip") return "archive";
  if (ext === "csv") return "sheet";
  return "doc";
};

const getFileBadgeStyle = (kind: AttachedFile["kind"]) => {
  switch (kind) {
    case "pdf":
      return {
        wrapper: "border-destructive/30 bg-destructive/10 text-destructive",
        Icon: FileText,
      };
    case "archive":
      return {
        wrapper: "border-warning/35 bg-warning/10 text-warning",
        Icon: FileArchive,
      };
    case "sheet":
      return {
        wrapper: "border-success/35 bg-success/10 text-success",
        Icon: FileSpreadsheet,
      };
    default:
      return {
        wrapper: "border-primary/30 bg-primary/15 text-accent-strong",
        Icon: FileText,
      };
  }
};

const readFileAsBase64 = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      const base64 = result.includes(",") ? result.split(",")[1] ?? "" : result;
      resolve(base64);
    };
    reader.onerror = () => reject(new Error(`Failed to read ${file.name}`));
    reader.readAsDataURL(file);
  });

const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Please enter your name")
    .max(NAME_MAX, `Name must be ${NAME_MAX} characters or less`),
  email: z
    .string()
    .trim()
    .min(1, "Please enter your email")
    .max(EMAIL_MAX, `Email must be ${EMAIL_MAX} characters or less`)
    .email("Please enter a valid email address"),
  message: z
    .string()
    .trim()
    .min(1, "Please enter a message")
    .max(MESSAGE_MAX, `Message must be ${MESSAGE_MAX} characters or less`),
  website: z.string().optional(),
});

type ContactForm = z.infer<typeof contactSchema>;

function MessageCounter({ control }: { control: Control<ContactForm> }) {
  const message = useWatch({ control, name: "message" }) ?? "";
  return (
    <span className="text-xs text-muted-foreground tabular-nums">
      {message.length}/{MESSAGE_MAX}
    </span>
  );
}

const Contact = () => {
  const [copied, setCopied] = useState(false);
  const [deliveryFallback, setDeliveryFallback] = useState(false);
  const [sentSuccess, setSentSuccess] = useState(false);
  const [attachments, setAttachments] = useState<AttachedFile[]>([]);
  const [previewItem, setPreviewItem] = useState<AttachedFile | null>(null);
  const [attachmentError, setAttachmentError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const { reducedMotion } = useAnimationContext();
  const copyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const attachmentsRef = useRef<AttachedFile[]>([]);

  attachmentsRef.current = attachments;
  const totalAttachmentBytes = attachments.reduce((sum, item) => sum + item.file.size, 0);

  useEffect(() => {
    return () => {
      if (copyTimer.current) clearTimeout(copyTimer.current);
      for (const item of attachmentsRef.current) {
        if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
      }
    };
  }, []);

  useEffect(() => {
    if (!previewItem) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPreviewItem(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [previewItem]);

  useEffect(() => {
    if (!sentSuccess) return;
    const timer = setTimeout(() => setSentSuccess(false), SUCCESS_DISMISS_MS);
    return () => clearTimeout(timer);
  }, [sentSuccess]);

  const {
    register,
    handleSubmit,
    reset,
    getValues,
    control,
    formState: { errors, isSubmitting },
  } = useForm<ContactForm>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: "", email: "", message: "", website: "" },
    mode: "onTouched",
  });

  const clearAllAttachments = () => {
    for (const item of attachmentsRef.current) {
      if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
    }
    setAttachments([]);
    setPreviewItem(null);
  };

  const addFiles = (incomingList: FileList | File[]) => {
    setAttachmentError(null);
    const incoming = Array.from(incomingList);
    if (incoming.length === 0) return;

    const next = [...attachments];
    let runningBytes = next.reduce((sum, item) => sum + item.file.size, 0);

    for (const file of incoming) {
      if (next.length >= MAX_ATTACHMENTS) {
        setAttachmentError(`Maximum ${MAX_ATTACHMENTS} files allowed per message.`);
        break;
      }

      const ext = getFileExtension(file.name);
      if (!ACCEPTED_FILE_EXTENSIONS.includes(ext)) {
        setAttachmentError(
          `"${file.name}" is not supported. Allowed: PDF, DOC, DOCX, PNG, JPG, WEBP, TXT, CSV, ZIP.`
        );
        continue;
      }

      if (file.size === 0) {
        setAttachmentError(`"${file.name}" is empty.`);
        continue;
      }

      if (runningBytes + file.size > MAX_TOTAL_BYTES) {
        setAttachmentError("Total attachments size cannot exceed 3 MB.");
        continue;
      }

      const duplicate = next.some(
        (existing) => existing.file.name === file.name && existing.file.size === file.size
      );
      if (duplicate) continue;

      const kind = classifyFile(file, ext);
      const previewUrl =
        kind === "image" || kind === "pdf" ? URL.createObjectURL(file) : undefined;

      next.push({
        id: `${file.name}-${file.size}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        file,
        ext: ext.toUpperCase() || "FILE",
        kind,
        previewUrl,
      });
      runningBytes += file.size;
    }

    setAttachments(next);
  };

  const handleFileInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      addFiles(e.target.files);
      e.target.value = "";
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (isSubmitting) return;
    if (e.dataTransfer.files) {
      addFiles(e.dataTransfer.files);
    }
  };

  const removeAttachment = (id: string) => {
    setAttachmentError(null);
    setAttachments((prev) => {
      const target = prev.find((item) => item.id === id);
      if (target?.previewUrl) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((item) => item.id !== id);
    });
    if (previewItem?.id === id) setPreviewItem(null);
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      setCopied(true);
      toast.success("Email copied to clipboard!");
      if (copyTimer.current) clearTimeout(copyTimer.current);
      copyTimer.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error(`Couldn't copy automatically — copy ${CONTACT_EMAIL} manually.`);
    }
  };

  const openMailtoFallback = () => {
    const values = getValues();
    const subject = encodeURIComponent(`Portfolio Contact - ${values.name || "Visitor"}`);
    const body = encodeURIComponent(
      `Name: ${values.name}\nEmail: ${values.email}\n\nMessage:\n${values.message}`
    );
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
  };

  const onSubmit = async (data: ContactForm) => {
    setDeliveryFallback(false);
    setSentSuccess(false);
    setAttachmentError(null);

    try {
      const encodedAttachments = await Promise.all(
        attachments.map(async ({ file }) => ({
          filename: file.name,
          contentType: file.type || "application/octet-stream",
          contentBase64: await readFileAsBase64(file),
        }))
      );

      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...data,
          attachments: encodedAttachments,
        }),
      });

      const payload = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
      };

      if (!res.ok) {
        if (res.status === 429) {
          toast.error(payload.error ?? "Too many messages sent. Please try again later.");
          return;
        }
        if (res.status === 400 || res.status === 413) {
          const msg = payload.error ?? "Attachment size or format is invalid (3 MB total limit).";
          setAttachmentError(msg);
          toast.error(msg);
          return;
        }
        setDeliveryFallback(true);
        toast.error(payload.error ?? "Could not send message directly.", {
          description: "Your message is preserved — you can send it via your email app or copy the address below.",
        });
        return;
      }

      setSentSuccess(true);
      clearAllAttachments();
      reset();
      toast.success("Message sent!", {
        description: "Thanks for reaching out — Ahmed will get back to you within 24 hours.",
      });
    } catch {
      setDeliveryFallback(true);
      toast.error("Network error while sending.", {
        description: "Your text is preserved — use the email app button or copy the address below.",
      });
    }
  };

  return (
    <section id="contact" className="section-padding relative">
      <div className="container mx-auto px-4">
        <div className="max-w-6xl mx-auto space-y-12">
          <div className="mx-auto max-w-3xl">
            <SectionHeading
              eyebrow="Get In Touch"
              title={"Let's Talk"}
              description="Available for Flutter and front-end work, on-site or remote. Usually replies within 24 hours."
              className="mb-12"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <SectionReveal className="space-y-4">
              <SectionItem direction="right">
                <div className="uv-panel p-5 group">
                  <div className="flex items-start gap-4">
                    <div className="p-3 rounded-xl bg-primary/15 text-accent-strong group-hover:scale-110 transition-transform duration-300">
                      <Mail className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-base mb-1 text-foreground">Email</h3>
                      <a
                        href={`mailto:${contact.email}`}
                        className="text-muted-foreground hover:text-accent-strong transition-colors text-sm"
                      >
                        {contact.email}
                      </a>
                    </div>
                  </div>
                </div>
              </SectionItem>

              <SectionItem direction="right">
                <div className="uv-panel p-5 group">
                  <div className="flex items-start gap-4">
                    <div className="p-3 rounded-xl bg-primary/15 text-accent-strong group-hover:scale-110 transition-transform duration-300">
                      <Phone className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-base mb-1 text-foreground">Phone / WhatsApp</h3>
                      <a
                        href={`tel:${contact.phone.e164}`}
                        className="text-muted-foreground hover:text-accent-strong transition-colors text-sm"
                      >
                        {contact.phone.display}
                      </a>
                    </div>
                  </div>
                </div>
              </SectionItem>

              <SectionItem direction="right">
                <div className="uv-panel p-5 group">
                  <div className="flex items-start gap-4">
                    <div className="p-3 rounded-xl bg-primary/15 text-accent-strong group-hover:scale-110 transition-transform duration-300">
                      <MapPin className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-base mb-1 text-foreground">Location</h3>
                      <p className="text-muted-foreground text-sm">{locationShort}</p>
                      {location.availableToRelocate && (
                        <p className="text-xs text-muted-foreground mt-1">Available to relocate</p>
                      )}
                    </div>
                  </div>
                </div>
              </SectionItem>
            </SectionReveal>

            <RevealOnScroll direction="left">
              <div className="uv-panel p-6">
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
                  {/* Honeypot anti-spam field */}
                  <div className="hidden" aria-hidden="true">
                    <label htmlFor="website">Website</label>
                    <input
                      id="website"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      {...register("website")}
                    />
                  </div>

                  <div>
                    <label htmlFor="name" className="text-sm font-medium mb-2 block text-foreground">
                      Name
                    </label>
                    <Input
                      id="name"
                      {...register("name")}
                      placeholder="Your name"
                      maxLength={NAME_MAX}
                      dir="auto"
                      disabled={isSubmitting}
                      className="border-border/60 bg-background focus-visible:ring-primary/60 focus-visible:border-primary transition-colors"
                      aria-invalid={!!errors.name}
                      aria-describedby={errors.name ? "name-error" : undefined}
                    />
                    {errors.name && (
                      <p id="name-error" role="alert" className="mt-1.5 text-xs text-destructive">
                        {errors.name.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="email" className="text-sm font-medium mb-2 block text-foreground">
                      Email
                    </label>
                    <Input
                      id="email"
                      type="email"
                      {...register("email")}
                      placeholder="your.email@example.com"
                      maxLength={EMAIL_MAX}
                      dir="ltr"
                      disabled={isSubmitting}
                      className="border-border/60 bg-background focus-visible:ring-primary/60 focus-visible:border-primary transition-colors"
                      aria-invalid={!!errors.email}
                      aria-describedby={errors.email ? "email-error" : undefined}
                    />
                    {errors.email && (
                      <p id="email-error" role="alert" className="mt-1.5 text-xs text-destructive">
                        {errors.email.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label htmlFor="message" className="text-sm font-medium text-foreground">
                        Message
                      </label>
                      <MessageCounter control={control} />
                    </div>
                    <Textarea
                      id="message"
                      {...register("message")}
                      placeholder="Tell me about the role, project, or timeline..."
                      rows={5}
                      maxLength={MESSAGE_MAX}
                      dir="auto"
                      disabled={isSubmitting}
                      className="border-border/60 bg-background focus-visible:ring-primary/60 focus-visible:border-primary transition-colors resize-none"
                      aria-invalid={!!errors.message}
                      aria-describedby={errors.message ? "message-error" : undefined}
                    />
                    {errors.message && (
                      <p id="message-error" role="alert" className="mt-1.5 text-xs text-destructive">
                        {errors.message.message}
                      </p>
                    )}
                  </div>

                  {/* Optional Attachments (up to 3 files, 3 MB total) */}
                  <div>
                    <div className="mb-2 flex items-center justify-between">
                      <label htmlFor="contact-attachments" className="text-sm font-medium text-foreground">
                        Attachments <span className="font-normal text-muted-foreground">(optional)</span>
                      </label>
                      <span className="text-xs text-muted-foreground tabular-nums">
                        {formatFileSize(totalAttachmentBytes)} / 3 MB
                      </span>
                    </div>

                    <input
                      ref={fileInputRef}
                      id="contact-attachments"
                      type="file"
                      multiple
                      accept={ACCEPT_ATTRIBUTE}
                      disabled={isSubmitting || attachments.length >= MAX_ATTACHMENTS}
                      onChange={handleFileInputChange}
                      className="sr-only"
                    />

                    <div
                      role="button"
                      tabIndex={isSubmitting || attachments.length >= MAX_ATTACHMENTS ? -1 : 0}
                      aria-disabled={isSubmitting || attachments.length >= MAX_ATTACHMENTS}
                      onClick={() => {
                        if (!isSubmitting && attachments.length < MAX_ATTACHMENTS) {
                          fileInputRef.current?.click();
                        }
                      }}
                      onKeyDown={(e) => {
                        if ((e.key === "Enter" || e.key === " ") && !isSubmitting && attachments.length < MAX_ATTACHMENTS) {
                          e.preventDefault();
                          fileInputRef.current?.click();
                        }
                      }}
                      onDragOver={(e) => {
                        e.preventDefault();
                        if (!isSubmitting && attachments.length < MAX_ATTACHMENTS) {
                          setIsDragging(true);
                        }
                      }}
                      onDragLeave={() => setIsDragging(false)}
                      onDrop={handleDrop}
                      className={cn(
                        "flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-dashed px-3.5 py-2.5 text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50",
                        isDragging
                          ? "border-primary bg-primary/10 text-foreground"
                          : "border-border/70 bg-background/70 text-muted-foreground hover:border-primary/60 hover:text-foreground",
                        (isSubmitting || attachments.length >= MAX_ATTACHMENTS) &&
                          "cursor-not-allowed opacity-60"
                      )}
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/15 text-accent-strong">
                          <Paperclip className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-medium text-foreground">
                            {attachments.length >= MAX_ATTACHMENTS
                              ? "Maximum 3 files attached"
                              : "Attach files or screenshots"}
                          </p>
                          <p className="truncate text-[11px] text-muted-foreground">
                            PDF, DOCX, PNG, JPG, WEBP, ZIP · up to 3 MB total
                          </p>
                        </div>
                      </div>
                      <span className="shrink-0 rounded-full border border-border/70 px-2.5 py-1 text-[11px] font-medium text-foreground">
                        Browse
                      </span>
                    </div>

                    {attachmentError && (
                      <p role="alert" className="mt-1.5 text-xs text-destructive">
                        {attachmentError}
                      </p>
                    )}

                    <AnimatePresence initial={false}>
                      {attachments.length > 0 && (
                        <ul className="mt-3 space-y-2" aria-label="Selected attachments">
                          {attachments.map((item) => {
                            const { id, file, ext, kind, previewUrl } = item;
                            const isImg = kind === "image" && !!previewUrl;
                            const canPreview = !!previewUrl;
                            const badge = getFileBadgeStyle(kind);

                            return (
                              <motion.li
                                key={id}
                                layout={!reducedMotion}
                                initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: -4 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.97 }}
                                transition={{ duration: 0.18 }}
                                className="group flex items-center gap-3 rounded-xl border border-border/70 bg-card/85 p-2.5 transition-colors hover:border-primary/45"
                              >
                                {isImg ? (
                                  <button
                                    type="button"
                                    onClick={() => setPreviewItem(item)}
                                    aria-label={`Preview ${file.name}`}
                                    title="Click to preview image"
                                    className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-border/70 bg-secondary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
                                  >
                                    <img
                                      src={previewUrl}
                                      alt={file.name}
                                      className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                                    />
                                    <span
                                      aria-hidden="true"
                                      className="absolute inset-0 flex items-center justify-center bg-background/60 opacity-0 transition-opacity group-hover:opacity-100"
                                    >
                                      <Eye className="h-3.5 w-3.5 text-foreground" />
                                    </span>
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => canPreview && setPreviewItem(item)}
                                    disabled={!canPreview}
                                    aria-label={canPreview ? `Preview ${file.name}` : `${ext} file`}
                                    title={canPreview ? "Click to preview document" : undefined}
                                    className={cn(
                                      "flex h-12 w-12 shrink-0 flex-col items-center justify-center gap-0.5 rounded-lg border transition-transform duration-200",
                                      badge.wrapper,
                                      canPreview
                                        ? "cursor-pointer hover:scale-[1.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
                                        : "cursor-default"
                                    )}
                                  >
                                    <badge.Icon className="h-4 w-4" aria-hidden="true" />
                                    <span className="text-[9px] font-bold tracking-wider uppercase leading-none">
                                      {ext}
                                    </span>
                                  </button>
                                )}

                                <div className="min-w-0 flex-1">
                                  <p
                                    className="truncate text-xs font-semibold text-foreground"
                                    title={file.name}
                                  >
                                    {file.name}
                                  </p>
                                  <div className="mt-1 flex items-center gap-2 text-[11px] text-muted-foreground">
                                    <span className="rounded border border-border/70 bg-secondary/50 px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide text-foreground/85">
                                      {ext}
                                    </span>
                                    <span className="tabular-nums">{formatFileSize(file.size)}</span>
                                    {canPreview && (
                                      <button
                                        type="button"
                                        onClick={() => setPreviewItem(item)}
                                        className="ml-auto inline-flex items-center gap-1 text-[11px] font-medium text-accent-strong hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 rounded"
                                      >
                                        <Eye className="h-3 w-3" aria-hidden="true" />
                                        Preview
                                      </button>
                                    )}
                                  </div>
                                </div>

                                <button
                                  type="button"
                                  onClick={() => removeAttachment(id)}
                                  disabled={isSubmitting}
                                  aria-label={`Remove ${file.name}`}
                                  title="Remove attachment"
                                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-transparent text-muted-foreground transition-colors hover:border-destructive/30 hover:bg-destructive/15 hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
                                >
                                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                                </button>
                              </motion.li>
                            );
                          })}
                        </ul>
                      )}
                    </AnimatePresence>
                  </div>

                  <div className="pt-2">
                    <Magnetic strength={0.2} className="w-full">
                      <Button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full h-11 bg-primary hover:bg-primary/90 text-primary-foreground rounded-full shadow-lg shadow-primary/20 hover:shadow-primary/30 transition-interaction"
                      >
                        {isSubmitting ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Sending...
                          </>
                        ) : (
                          <>
                            <Send className="mr-2 h-4 w-4" />
                            Send Message
                          </>
                        )}
                      </Button>
                    </Magnetic>
                  </div>

                  <p className="text-xs text-muted-foreground">
                    Delivered directly to my inbox — no external mail app required.
                  </p>

                  <AnimatePresence>
                    {sentSuccess && (
                      <motion.div
                        role="status"
                        initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                        transition={{ duration: 0.2 }}
                        className="flex items-start gap-2.5 rounded-xl border border-success/40 bg-success/10 p-3.5 text-xs leading-relaxed text-foreground"
                      >
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                        <div className="min-w-0 flex-1">
                          <p className="font-semibold text-foreground">Message delivered</p>
                          <p className="mt-0.5 text-muted-foreground">
                            Your message reached {CONTACT_EMAIL}. Expect a reply within 24 hours.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setSentSuccess(false)}
                          aria-label="Dismiss confirmation message"
                          className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-success/15 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
                        >
                          <X className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {deliveryFallback && (
                    <div
                      role="status"
                      className="space-y-2.5 rounded-xl border border-border/60 bg-secondary/40 p-3.5 text-xs leading-relaxed"
                    >
                      <p className="font-semibold text-foreground">
                        Direct delivery is temporarily unavailable.
                      </p>
                      <p className="text-muted-foreground break-words">
                        Your message above is preserved. Send it with your default email app or copy{" "}
                        {CONTACT_EMAIL} manually{attachments.length > 0 ? " (remember to re-attach your files)" : ""}.
                      </p>
                      <Button
                        type="button"
                        size="sm"
                        variant="secondary"
                        onClick={openMailtoFallback}
                        className="w-full text-xs"
                      >
                        <ExternalLink className="mr-2 h-3.5 w-3.5" />
                        Open in Email App
                      </Button>
                    </div>
                  )}

                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleCopyEmail}
                    className="w-full border-border/80 bg-card text-card-foreground text-xs font-medium tracking-[0.08em] uppercase hover:bg-primary/15 hover:border-primary/60 hover:text-accent-strong"
                  >
                    {copied ? (
                      <>
                        <Check className="mr-2 h-4 w-4 text-success" />
                        Email Copied
                      </>
                    ) : (
                      <>
                        <Copy className="mr-2 h-4 w-4" />
                        Copy Email Address
                      </>
                    )}
                  </Button>
                </form>
              </div>
            </RevealOnScroll>
          </div>
        </div>
      </div>

      {/* Attachment Preview Modal (Images & PDFs) */}
      <AnimatePresence>
        {previewItem && previewItem.previewUrl && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={`Preview ${previewItem.file.name}`}
            initial={reducedMotion ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={() => setPreviewItem(null)}
            className="fixed inset-0 z-[120] flex items-center justify-center bg-background/85 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={reducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.18 }}
              onClick={(e) => e.stopPropagation()}
              className="flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-2xl"
            >
              <div className="flex items-center justify-between gap-3 border-b border-border/70 px-4 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-foreground">
                    {previewItem.file.name}
                  </p>
                  <p className="text-xs text-muted-foreground tabular-nums">
                    {previewItem.ext} · {formatFileSize(previewItem.file.size)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setPreviewItem(null)}
                  aria-label="Close preview"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border/70 text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="flex min-h-0 flex-1 items-center justify-center overflow-auto bg-background/60 p-4">
                {previewItem.kind === "image" ? (
                  <img
                    src={previewItem.previewUrl}
                    alt={previewItem.file.name}
                    className="max-h-[72vh] w-auto rounded-lg object-contain"
                  />
                ) : (
                  <iframe
                    src={previewItem.previewUrl}
                    title={previewItem.file.name}
                    className="h-[72vh] w-full rounded-lg border border-border/60 bg-background"
                  />
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};

export default Contact;
