import { Routes, Route } from "react-router-dom";
import People from "./pages/People";
import MyRSVPs from "./pages/MyRSVPs";
import Login from "./pages/Login";
import MyEvents from "./pages/MyEvents";
import Register from "./pages/register";
import Home from "./pages/Home";
import EditEvent from "./pages/EditEvent";
import EventDetails from "./pages/EventDetails";
import CreateEvent from "./pages/CreateEvent";
import Profile from "./pages/Profile";
import ProtectedRoute from "./components/ProtectedRoutes";

function App() {
    return (
        <Routes>
            <Route path="/" element={<Home />} />

            <Route path="/login" element={<Login />} />

            <Route path="/register" element={<Register />} />

            <Route
                path="/events/:id"
                element={<EventDetails />}
            />

            <Route
                path="/create-event"
                element={
                    <ProtectedRoute>
                        <CreateEvent />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/my-events"
                element={
                    <ProtectedRoute>
                        <MyEvents />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/events/:id/edit"
                element={
                    <ProtectedRoute>
                        <EditEvent />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/my-rsvps"
                element={
                    <ProtectedRoute>
                        <MyRSVPs />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/profile"
                element={
                    <ProtectedRoute>
                        <Profile />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/people"
                element={
                    <ProtectedRoute>
                        <People />
                    </ProtectedRoute>
                }
            />
        </Routes>
    );
}

export default App;