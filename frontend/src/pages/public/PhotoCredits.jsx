import { photoCredits } from "../../data/photos";

export default function PhotoCredits() {
  return (
    <section className="page-intro photo-credits-page">
      <div className="container">
        <span className="eyebrow">Image sources</span>
        <h1>Photo credits</h1>
        <p>These representative photos show education and community life in India. They are illustrative and are not photographs of Maharshi Dayanand Sneh Ashram or its beneficiaries.</p>
        <ul className="photo-credit-list">
          {photoCredits.map((credit) => (
            <li key={credit.sourceUrl}>
              <span><a href={credit.sourceUrl} target="_blank" rel="noreferrer">{credit.title}</a> — {credit.creator}</span>
              <a href={credit.licenseUrl} target="_blank" rel="noreferrer">{credit.license}</a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
