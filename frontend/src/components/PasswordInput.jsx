import { useState } from "react";

// Password field with a Show / Hide button
export default function PasswordInput({ id, name, value, onChange, hasError, placeholder, autoComplete }) {
  const [show, setShow] = useState(false);
  return (
    <div className="password-wrap">
      <input
        id={id} name={name} type={show ? "text" : "password"} value={value} onChange={onChange}
        placeholder={placeholder} autoComplete={autoComplete}
        className={`input ${hasError ? "input-error" : ""}`}
      />
      <button type="button" className="show-btn" onClick={() => setShow(!show)} aria-label={show ? "Hide password" : "Show password"}>
        {show ? "Hide" : "Show"}
      </button>
    </div>
  );
}
