import Image from "next/image";

type LogoProps = {
  size?: number;
  className?: string;
  priority?: boolean;
};

export function Logo({ size = 40, className, priority = true }: LogoProps) {
  return (
    <span className={`inline-flex ${className ?? ""}`}>
      <Image
        src="/logo/vss_logo_black.png"
        alt="VagSocietySerbia"
        width={size}
        height={Math.round((size * 407) / 1500)}
        className="block h-auto dark:hidden"
        priority={priority}
      />
      <Image
        src="/logo/vss_logo_white.png"
        alt="VagSocietySerbia"
        width={size}
        height={Math.round((size * 407) / 1500)}
        className="hidden h-auto dark:block"
        priority={priority}
      />
    </span>
  );
}
