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
                    <a className="mainButton" data-build="button" href="/Connor_Banning_Resume.pdf" target="_blank" rel="noreferrer">Résumé</a>
                </div>
        </section>
    )
}
