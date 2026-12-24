import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis } from "recharts";

const TONES = {
  purple: "from-[#6B34A8] to-[#4A1D7A]",
  blue: "from-[#5B8DEF] to-[#3B63C4]",
  amber: "from-[#F2B84B] to-[#D8912A]",
  green: "from-[#34D399] to-[#12916A]",
};

export function StatCard({ icon: Icon, label, value, tone = "purple", note }) {
  return (
    <div className="card-lux card-lift p-5">
      <div className="flex items-start justify-between">
        <span className={`grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br text-white shadow-md ${TONES[tone]}`}>
          <Icon className="h-4 w-4" />
        </span>
        {note && <span className="rounded-full bg-secondary px-2 py-0.5 text-[10px] font-bold text-primary">{note}</span>}
      </div>
      <div className="mt-4 font-heading text-2xl font-extrabold tracking-tight">{value}</div>
      <div className="mt-0.5 text-[11.5px] text-muted-foreground">{label}</div>
    </div>
  );
}

export function StatusChart({ data }) {
  const colors = ["#94a3b8", "#5B8DEF", "#F2B84B", "#7C3AED", "#34D399"];
  return (
    <div className="card-lux p-5">
      <div className="flex items-center justify-between">
        <h3 className="font-heading text-[14px] font-bold">توزيع المسار</h3>
        <span className="text-[11px] text-muted-foreground">حسب الحالة</span>
      </div>
      <div className="mt-4 h-[140px] w-full" dir="ltr">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 6, right: 4, left: 4, bottom: 0 }}>
            <XAxis dataKey="name" tickLine={false} axisLine={false} tick={{ fontSize: 10, fill: "#736a7c" }} />
            <Tooltip
              cursor={{ fill: "rgba(74,29,122,0.05)" }}
              contentStyle={{ borderRadius: 12, border: "1px solid #e8e5eb", fontSize: 12 }}
            />
            <Bar dataKey="value" radius={[8, 8, 8, 8]} barSize={26}>
              {data.map((_, i) => (
                <Cell key={i} fill={colors[i % colors.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}