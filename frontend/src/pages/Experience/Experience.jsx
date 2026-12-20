import CarouselPage from "../CarouselPage"

const roles = [
    {
        title: "Lead Aquatics Supervisor",
        dates: "2024 - Present",
        bullets: [
            "Lead aquatic safety planning and daily operations for a lifeguard team in a high-traffic recreational environment.",
            "Coordinate staff in-service training to reinforce emergency response procedures, water-rescue skills, and safety compliance.",
            "Partner with internal departments to resolve operational issues, communicate safety needs, and support facility-wide programming."
        ]
    },
    {
        title: "Computer Science Tutor",
        dates: "August 2026 – Present",
        bullets: [
            "Tutor students through Kent State University's Department of Computer Science, helping them work through programming concepts and coursework."
        ]
    }
]

export default function Experience() {
    return (
        <CarouselPage title="Experience">
            {roles.map((role) => (
                <article key={role.title}>
                    <h2>{role.title}</h2>
                    <p className="cardNote">{role.dates}</p>
                    <ul>
                        {role.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}
                    </ul>
                </article>
            ))}
        </CarouselPage>
    )
}
