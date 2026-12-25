import React, { useState } from "react";
import axios from "axios";
import { useForm } from "react-hook-form";

export default function Attendance() {
    const [loading, setLoading] = useState(false);
    const [attendanceData, setAttendanceData] = useState(null);
    const { register, handleSubmit, watch } = useForm();

    const fetchStudentDetails = () => {
        const enrollment = (watch("enrollment") || "").trim();
        if (!enrollment) return;
        const responseObject = { enrollment: enrollment.toLowerCase() };

        setLoading(true); // Optional: show loading state

        axios
            .post("/admin/getattendance", responseObject, {
                headers: {
                    "admin-auth-token": localStorage.token,
                    "Content-Type": "application/json",
                },
            })
            .then((response) => {
                setAttendanceData(response.data);
                setLoading(false);
            })
            .catch((error) => {
                console.log({ error });
                setLoading(false);
            });
    };

    const onSubmit = (data) => {
        const updatedData = attendanceData;
        if (!updatedData) return;

        Object.keys(updatedData.subjects_attend).forEach((i) => {
            const value = data.attendance && data.attendance[i];
            if (value && String(value).trim() !== "") {
                updatedData.subjects_attend[i].daysoutof90 = value;
            }
        });

        axios
            .post("/admin/attendance", updatedData, {
                headers: {
                    "admin-auth-token": localStorage.token,
                    "Content-Type": "application/json",
                },
            })
            .then((res) => {
                alert("Attendance Record successfully Added!");
            })
            .catch((error) => {
                console.log({ error });
            });
    };

    return (
        <div className="admin-certificates-page pt-5">
            <div className="card col-md-8 mx-auto">
                <div className="card-body">
                    <form onSubmit={handleSubmit(onSubmit)}>
                        <h5>Enter the Attendance Record of any Student.</h5>
                        <div className="form-group">
                            <label htmlFor="enrollment">Enrollment no.</label>
                            <input
                                type="text"
                                className="form-control"
                                id="enrollment"
                                name="enrollment"
                                placeholder="IIT20XX001"
                                ref={register}
                            />
                        </div>
                        <button
                            type="button"
                            className="btn btn-warning mx-auto"
                            onClick={fetchStudentDetails}
                        >
                            {loading
                                ? "Loading..."
                                : "Fetch Student's Attendance"}
                        </button>
                        <h5>Courses</h5>
                        {attendanceData?.subjects_attend.map((item, key) => (
                            <div className="form-row" key={key}>
                                <div className="col-md-2">
                                    <input
                                        type="text"
                                        className="form-control"
                                        placeholder={item.course_ID}
                                        disabled
                                        name="cID"
                                    />
                                </div>
                                <div className="col">
                                    <input
                                        type="text"
                                        className="form-control"
                                        placeholder={item.course_Name}
                                        disabled
                                        name="cName"
                                    />
                                </div>
                                <div className="col">
                                    <input
                                        type="text"
                                        className="form-control"
                                        placeholder={item.daysoutof90}
                                        name={`attendance[${key}]`}
                                        ref={register}
                                    />
                                </div>
                            </div>
                        ))}
                        <button type="submit" className="btn btn-primary">
                            Submit
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}
