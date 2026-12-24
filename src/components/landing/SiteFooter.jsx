import { Mail, MessageCircle, Instagram } from "lucide-react";
import { useLang } from "@/lib/lang";

export default function SiteFooter() {
  const { tr } = useLang();

  return (
    <footer className="border-t border-border bg-white">
      <div className="wrap grid gap-10 py-14 md:grid-cols-[1.2fr_1fr_0.8fr]">
        <div>
          <div className="flex items-center gap-3">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-primary text-sm font-bold text-white">Z</span>
            <span className="font-heading text-base font-bold tracking-[0.14em]">ZEDNOVA</span>
          </div>
          <p className="mt-4 max-w-xs text-[13px] leading-7 text-muted-foreground">
            {tr(
              "نظام حجز واتساب تلقائي لعيادات الأسنان والتجميل في الرياض. عيادة واحدة، فريق 3 إلى 15 شخص، ونتولى الباقي.",
              "An automatic WhatsApp booking system for dental and beauty clinics in Riyadh. One clinic, a team of 3 to 15, and we handle the rest.",
            )}
          </p>
          <p className="mt-3 text-[12.5px] text-muted-foreground" dir="ltr">
            zednova.app
          </p>
        </div>

        <div>
          <h4 className="text-[12px] font-bold uppercase tracking-[0.15em] text-muted-foreground">
            {tr("تواصل", "Contact")}
          </h4>
          <ul className="mt-4 space-y-3 text-[13px]">
            <li className="flex items-center gap-2.5">
              <Mail className="h-4 w-4 text-primary" />
              <a href="mailto:hello@zednova.app" className="hover:text-primary">hello@zednova.app</a>
            </li>
            <li className="flex items-center gap-2.5">
              <MessageCircle className="h-4 w-4 text-primary" />
              <span className="text-muted-foreground">WhatsApp Business</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Instagram className="h-4 w-4 text-primary" />
              <span className="text-muted-foreground">Instagram DM</span>
            </li>
          </ul>
        </div>

        <div className="flex items-start">
          <a href="#book" className="btn-primary w-full">{tr("احجز مكانك", "Book your spot")}</a>
        </div>
      </div>

      <div className="border-t border-border py-6 text-center text-[11.5px] text-muted-foreground">
        © {new Date().getFullYear()} Zednova — {tr("الرياض، السعودية", "Riyadh, Saudi Arabia")}
      </div>
    </footer>
  );
}