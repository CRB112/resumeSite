import ProjectsButton from "./buttons/ProjectButton"
import EducationButton from "./buttons/Achievements"
import ExperienceButton from "./buttons/ExperienceButton"


export default function Links() {
    return (
        <section className="panel homePanel homeLinks" data-build="panel">
            <h1>More Info</h1>
                <div>
                    <ProjectsButton />
                    <EducationButton />
                    <ExperienceButton />
                </div>
        </section>
    )
}
