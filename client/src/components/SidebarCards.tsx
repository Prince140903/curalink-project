const sidebarCards = [
  {
    title: "Recent Studies",
    text: "Latest research articles and findings.",
    icon: "📄",
  },
  {
    title: "Clinical Trials",
    text: "Active and completed clinical trials.",
    icon: "🧪",
  },
  {
    title: "Personalized Insights",
    text: "Tailored answers for your health needs.",
    icon: "❤️",
  },
];

export const SidebarCards = () => {
  return (
    <aside className="sidebar-grid" aria-label="Feature highlights">
      {sidebarCards.map((card) => (
        <article key={card.title} className="sidebar-card">
          <div className="sidebar-icon" aria-hidden="true">
            {card.icon}
          </div>
          <div>
            <h3>{card.title}</h3>
            <p>{card.text}</p>
          </div>
        </article>
      ))}
    </aside>
  );
};
