interface Props {
  score: number | null;
  loading?: boolean;
}

export default function CreditScore({ score, loading }: Props) {
  if (loading) return <p>Loading score…</p>;
  if (score === null) return <p>No score yet</p>;

  const color = score >= 700 ? "green" : score >= 500 ? "orange" : "red";

  return (
    <div style={{ textAlign: "center" }}>
      <p style={{ fontSize: 48, fontWeight: "bold", color }}>{score}</p>
      <p style={{ color }}>
        {score >= 700 ? "Good" : score >= 500 ? "Fair" : "Poor"}
      </p>
    </div>
  );
}
