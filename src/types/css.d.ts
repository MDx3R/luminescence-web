import "react";

declare module "react" {
  /** Пользовательские свойства CSS в style без приведения типов. */
  interface CSSProperties {
    [property: `--${string}`]: string | number | undefined;
  }
}
