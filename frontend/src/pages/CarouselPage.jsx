import { Link } from "react-router-dom"
import Carousel from "../components/carousel/carousel"
import ContactDetails from "../components/ContactDetails"
import "./page.css"

export default function CarouselPage({ title, children }) {
    return (
        <main className="carouselPage">
            <header className="pageHeader">
                <Link className="homeButton" to="/">← Home</Link>
                <h1 data-build="text">{title}</h1>
            </header>
            <Carousel label={title}>{children}</Carousel>
            <ContactDetails />
        </main>
    )
}
