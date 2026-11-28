import { a } from "../lib/assets";

/** Single-colour icon, tinted with currentColor (use text-* classes). */
export function Icon({ name, size = 24, className = "", style }) {
  return (
    <span
      aria-hidden
      className={`icon-mask inline-block shrink-0 ${className}`}
      style={{ width: size, height: size, "--icon": `url("${a(name)}")`, ...style }}
    />
  );
}

/** Multi-colour asset rendered as-is. */
export function Img({ name, className = "", alt = "", ...rest }) {
  return <img src={a(name)} alt={alt} draggable={false} className={`block max-w-none select-none ${className}`} {...rest} />;
}
