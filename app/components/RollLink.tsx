import type { ComponentPropsWithoutRef } from "react";

type RollTextProps = {
  text: string;
  className?: string;
};

/** Visual-only rolling text. Screen readers get the plain label once. */
export const RollText = ({ text, className = "" }: RollTextProps) => {
  const chars = Array.from(text);
  const row = (variant: "main" | "ghost") => (
    <span className={`roll__row roll__row--${variant}`} aria-hidden="true">
      {chars.map((char, i) => (
        <span
          key={i}
          className="roll__char"
          style={{ "--i": i } as React.CSSProperties}
        >
          {char}
        </span>
      ))}
    </span>
  );

  return (
    <span className={`roll ${className}`}>
      <span className="sr-only">{text}</span>
      {row("main")}
      {row("ghost")}
    </span>
  );
};

type RollLinkProps = ComponentPropsWithoutRef<"a"> & {
  label: string;
  external?: boolean;
};

const RollLink = ({
  label,
  external = false,
  className = "",
  ...rest
}: RollLinkProps) => (
  <a
    {...rest}
    className={`roll-trigger inline-flex ${className}`}
    {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
  >
    <RollText text={label} />
    {external && <span className="sr-only"> (opens in a new tab)</span>}
  </a>
);

export default RollLink;
