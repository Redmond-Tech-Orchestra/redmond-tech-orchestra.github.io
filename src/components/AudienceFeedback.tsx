import type { AudienceFeedbackContent } from "../content/types";

/** Survey results as one stacked bar per question. The key repeats every value as text. */
export default function AudienceFeedback({ feedback }: { feedback: AudienceFeedbackContent }) {
  return (
    <section className="feedback">
      <h3>{feedback.heading}</h3>
      {feedback.questions.map((question) => (
        <div className="feedback__question" key={question.title}>
          <div className="feedback__title">
            <h4>{question.title}</h4>
            <p>{question.summary}</p>
          </div>
          <div className="feedback__bar" aria-hidden="true">
            {question.answers.map((answer, i) => (
              <span
                className={`feedback__segment feedback__shade-${i + 1}${answer.percent < 10 ? " feedback__segment--thin" : ""}`}
                style={{ flexGrow: answer.percent }}
                key={answer.label}
              >
                {answer.percent}%
              </span>
            ))}
          </div>
          <ul className="feedback__key">
            {question.answers.map((answer, i) => (
              <li key={answer.label}>
                <span className={`feedback__swatch feedback__shade-${i + 1}`} aria-hidden="true" />
                {answer.label}: {answer.percent}%
              </li>
            ))}
          </ul>
        </div>
      ))}
      <p className="feedback__source">{feedback.source}</p>
    </section>
  );
}
