import * as React from "react";
import { Eye, EyeOff } from "lucide-react";
import { Input } from "./input";

/** Password input with a show / hide toggle. */
const PasswordInput = React.forwardRef(function PasswordInput(props, ref) {
  const [visible, setVisible] = React.useState(false);
  return (
    <Input
      ref={ref}
      type={visible ? "text" : "password"}
      autoComplete="current-password"
      endAdornment={
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          className="flex size-8 cursor-pointer items-center justify-center rounded-md text-black/60 hover:bg-muted hover:text-black"
          aria-label={visible ? "Hide password" : "Show password"}
        >
          {visible ? <EyeOff /> : <Eye />}
        </button>
      }
      {...props}
    />
  );
});

export { PasswordInput };
