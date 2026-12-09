import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { buttonClasses, type ButtonStyleOptions } from './button-styles';

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & Omit<ButtonStyleOptions, 'className'>;

/**
 * Button · variant: primary | secondary | ghost | danger · size: sm | md | touch | lg.
 * Icon-only buttons must pass `aria-label`.
 */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant, size, iconOnly, block, className, type = 'button', ...rest },
  ref,
) {
  return <button ref={ref} type={type} className={buttonClasses({ variant, size, iconOnly, block, className })} {...rest} />;
});
