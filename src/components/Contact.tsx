import { useEffect, useRef, useState } from "react";
import { Check, CheckCircle2, Copy, ExternalLink, Loader2, Mail, MapPin, Phone, Send, X } from "lucide-react";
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
import { contact, location, locationShort } from "@/data/profile";

const CONTACT_EMAIL = contact.email;
const NAME_MAX = 100;
const EMAIL_MAX = 254;
const MESSAGE_MAX = 2000;
const SUCCESS_DISMISS_MS = 6000;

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
  const { reducedMotion } = useAnimationContext();
  const copyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimer.current) clearTimeout(copyTimer.current);
    };
  }, []);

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

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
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
        setDeliveryFallback(true);
        toast.error(payload.error ?? "Could not send message directly.", {
          description: "Your message is preserved — you can send it via your email app or copy the address below.",
        });
        return;
      }

      setSentSuccess(true);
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
                        {CONTACT_EMAIL} manually.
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
    </section>
  );
};

export default Contact;
