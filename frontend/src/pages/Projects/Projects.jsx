import CarouselPage from "../CarouselPage"
import projects from "./projects.json"

export default function Projects() {
    return (
        <CarouselPage title="Projects">
            {projects.map((project) => (
                <article className="projectCard" key={project.title}>
                    <h2>{project.title}</h2>
                    <p className="cardNote">{project.stack}</p>
                    <img className="cardImage" src={project.image} alt={project.imageAlt} />
                    <p>{project.description}</p>
                    <a href={project.link} target="_blank" rel="noreferrer">
                        View on GitHub <span aria-hidden="true">↗</span>
                        <span className="sr-only">: {project.title} (opens in a new tab)</span>
                    </a>
                </article>
            ))}
        </CarouselPage>
    )
}
