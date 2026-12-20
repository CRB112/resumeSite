import {useNavigate} from "react-router-dom";

export default function AchievementsButton() {
    const navigate = useNavigate();
    
    return (
        <button className="mainButton" data-build="button" onClick={() => navigate("/Achievements")}>
            Achievements
        </button>
    )
}