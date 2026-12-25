"use client";
import { btn } from "../styles";
import { Icon } from "../ui";

export function PrintButton() {
  return <button type="button" onClick={() => window.print()} className={btn.ghost}><Icon name="print" />הדפסה</button>;
}
