interface IconProps {
  name: string;
  className?: string;
}

export function Icon({ name, className }: IconProps) {
  return <span className={`icon-asset${className ? ` ${className}` : ''}`} role="presentation"
    style={{ maskImage: `url('/assets/icons/${name}.svg')`, WebkitMaskImage: `url('/assets/icons/${name}.svg')` }} />;
}
