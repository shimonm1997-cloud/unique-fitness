import { Shell } from "./Shell";

export default function LinkNotFound() {
  return (
    <Shell>
      <div className="m-auto max-w-md py-16 text-center">
        <h1 className="display text-5xl">הקישור אינו בתוקף</h1>
        <p className="mt-4 text-lg text-bone/85">ייתכן שהקישור הועתק חלקית או הוחלף. פנו להנהלת הסטודיו לקבלת קישור חדש.</p>
      </div>
    </Shell>
  );
}
