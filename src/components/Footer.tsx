import "./Footer.css";
export default function Footer({ inert = false }: { inert?: boolean }) {
  return (
    <footer className="attribution" inert={inert}>
      <span className="separator" aria-hidden="true">
        •
      </span>
      Coded by
      <a
        href="https://www.frontendmentor.io/profile/yehudahason"
        target="_blank"
        rel="noopener noreferrer"
      >
        @Yehuda Hason
      </a>
    </footer>
  );
}
