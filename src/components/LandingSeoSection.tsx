interface FaqItem {
  question: string;
  answer: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'Do I need to know LaTeX?',
    answer:
      'No. Fill in the guided form and ResumeTeX Studio generates clean, properly escaped LaTeX automatically using an ATS-friendly single-column template.',
  },
  {
    question: 'Can I edit the LaTeX myself?',
    answer:
      'Yes. The built-in online LaTeX editor supports syntax highlighting, line-numbered error diagnostics, and updates the live PDF preview automatically after you edit.',
  },
  {
    question: 'Is ResumeTeX Studio free?',
    answer:
      'Yes. ResumeTeX Studio is completely free to use with no account required, and your progress saves automatically in your browser.',
  },
  {
    question: 'What formats can I export?',
    answer:
      'You can export both the compiled, print-ready A4 PDF and the editable .tex source file with one click.',
  },
];

export function LandingSeoSection() {
  return (
    <section className="seo-section" aria-labelledby="about-heading">
      <div className="seo-card">
        <h2 id="about-heading" className="seo-heading">
          Why use an ATS-friendly LaTeX resume template?
        </h2>
        <p className="seo-copy">
          ResumeTeX Studio is a free LaTeX resume maker and online LaTeX CV generator built
          for students, software engineers, and job seekers who want sharp typography without
          fighting raw TeX formatting. Most companies screen applications with an Applicant
          Tracking System (ATS) that parses PDFs linearly from top to bottom. Multi-column
          layouts, graphics, icons, and nested tables often scramble contact details or hide
          important keywords. Our fixed ATS resume template LaTeX layout uses a single column,
          standard section headings, plain-text bullet lists, and selectable T1 fonts so both
          recruiters and automated parsers read every line accurately.
        </p>

        <h2 id="faq-heading" className="seo-heading seo-faq-heading">
          Frequently asked questions
        </h2>
        <div className="faq-list">
          {FAQ_ITEMS.map((item) => (
            <details className="faq-item" key={item.question}>
              <summary className="faq-question">{item.question}</summary>
              <p className="faq-answer">{item.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
