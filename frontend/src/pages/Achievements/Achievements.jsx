import CarouselPage from "../CarouselPage"

export default function Achievements() {
    return (
        <CarouselPage title="Achievements">
            <article>
                <h2>Bachelor of Science</h2>
                <dl>
                    <div className="infoRow">
                        <dt>Study</dt>
                        <dd>Computer Science</dd>
                    </div>
                    <div className="infoRow">
                        <dt>University</dt>
                        <dd>Kent State University</dd>
                    </div>
                    <div className="infoRow">
                        <dt>Graduation</dt>
                        <dd>May, 2027</dd>
                    </div>
                    <div className="infoRow">
                        <dt>Relevant Coursework</dt>
                        <dd>Data Structures · Algorithms · Database Design · Software Engineering · Computer Architecture · Operating Systems</dd>
                    </div>
                </dl>
            </article>
            <article>
                <h2>Hackathons</h2>
                <dl>
                    <div className="infoRow">
                        <dt>Qiskit Fall Fest 2026</dt>
                        <dd><a href="https://github.com/Kent-Brogrammers/Q-Atlas" target="_blank" rel="noreferrer">Q-Atlas</a></dd>
                        <dd><img className="cardImage" src="/images/qiskit-fall-fest.webp" alt="Our team at a table during Qiskit Fall Fest at Ohio State" /></dd>
                    </div>
                    <div className="infoRow">
                        <dt>Stark State Halloween Hackathon 2026</dt>
                        <dd>Overall winner · <a href="https://github.com/Kent-Brogrammers/ExitZero" target="_blank" rel="noreferrer">ExitZero</a></dd>
                        <dd><img className="cardImage" src="/images/stark-state-hackathon.webp" alt="Group photo at the Stark State Halloween Hackathon" /></dd>
                    </div>
                    <div className="infoRow">
                        <dt>Kent Hack Enough 2026</dt>
                        <dd>SnowFlake API winner · <a href="https://github.com/Kent-Brogrammers/Spending-saver" target="_blank" rel="noreferrer">Spending-Saver</a></dd>
                        <dd><img className="cardImage" src="/images/spending-saver.webp" alt="GitHub card for the Spending-Saver repository" /></dd>
                    </div>
                </dl>
            </article>
            <article>
                <h2>Certifications</h2>
                <dl>
                    <div className="infoRow">
                        <dt>Google</dt>
                        <dd>Google IT Automation With Python</dd>
                    </div>
                </dl>
            </article>
        </CarouselPage>
    )
}
