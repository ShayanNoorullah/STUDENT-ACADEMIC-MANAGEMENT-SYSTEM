// Browser-only backend used by the hosted demo (REACT_APP_DEMO=true).
// It answers the same routes as the Express API and keeps changes in localStorage.
import axios from "axios";
import { semesterCourses, students, faculty, timetable, notices } from "./data";

const KEY = "sams-demo-v1";
export const DEMO_STUDENT = { email: "student@demo.edu", password: "demo1234" };
export const DEMO_ADMIN = { email: "admin@demo.edu", password: "demo1234" };

const stamp = (d = new Date()) =>
    d.toLocaleString("en-GB", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

function seed() {
    const now = Date.now();
    return {
        students: students.map((s, i) => ({
            ...s,
            notifs: notices.map((message, k) => ({ message, sent_time: stamp(new Date(now - (k + 1) * 86400000 * (i + 1))) })),
            certs: i === 0 ? [{ type: "bonafide", link: "/sample-certificate.pdf" }] : [],
            requests: [],
        })),
        faculty,
        calendar: "/demo-calendar.pdf",
        logs: [
            { createdAt: new Date(now - 3 * 3600000).toISOString(), action: "Uploaded the academic calendar", role: "admin" },
            { createdAt: new Date(now - 2 * 3600000).toISOString(), action: "Posted an announcement to IIT2023014", role: "admin" },
            { createdAt: new Date(now - 3600000).toISOString(), action: "IIT2023014 signed in", role: "student" },
        ],
    };
}

function load() {
    try {
        const raw = localStorage.getItem(KEY);
        if (raw) return JSON.parse(raw);
    } catch (e) {}
    const db = seed();
    save(db);
    return db;
}
function save(db) {
    try {
        localStorage.setItem(KEY, JSON.stringify(db));
    } catch (e) {}
}
export function resetDemo() {
    localStorage.removeItem(KEY);
}

const coursesFor = (branch, semester) =>
    (semesterCourses.find((c) => c.branch === branch && Number(c.semester) === Number(semester)) || { course_list: [] })
        .course_list;

const log = (db, action, role) => db.logs.push({ createdAt: new Date().toISOString(), action, role });

const cgpi = (sgpi) => (sgpi.length ? Math.round((sgpi.reduce((a, b) => a + Number(b), 0) / sgpi.length) * 100) / 100 : 0);

function marksOf(s) {
    return coursesFor(s.branch, s.semester).map((c, i) => {
        const m = (s.marks && s.marks[i]) || [0, 0, 0, 0, 0];
        return { ...c, marks: { c1: m[0], c2: m[1], c3: m[2], total: m[3], gpa: m[4] } };
    });
}
function attendanceOf(s) {
    return coursesFor(s.branch, s.semester).map((c, i) => ({ ...c, daysoutof90: (s.attendance && s.attendance[i]) || 0 }));
}

class HttpError extends Error {
    constructor(status, data) {
        super(typeof data === "string" ? data : "Request failed");
        this.status = status;
        this.data = data;
    }
}

function who(db, headers) {
    const token = (headers && (headers["auth-token"] || headers["admin-auth-token"])) || localStorage.token || "";
    if (token === "demo.admin") return { admin: true };
    const m = /^demo\.student\.(.+)$/.exec(token);
    const s = m && db.students.find((x) => x.username === m[1]);
    if (!s) throw new HttpError(401, "Please sign in again");
    return { student: s };
}

function readFile(file) {
    return new Promise((resolve) => {
        if (!file || typeof file === "string") return resolve(null);
        if (file.size > 600 * 1024) return resolve(URL.createObjectURL(file));
        const r = new FileReader();
        r.onload = () => resolve(r.result);
        r.onerror = () => resolve(null);
        r.readAsDataURL(file);
    });
}

async function route(method, path, body, headers) {
    const db = load();
    const done = (data) => {
        save(db);
        return data;
    };

    // ---- auth ----
    if (method === "post" && path === "/student/login") {
        const s = db.students.find((x) => x.email.toLowerCase() === String(body.email || "").toLowerCase());
        if (!s || s.password !== body.password) throw new HttpError(400, "Email or password is incorrect");
        if (s.access === false || s.access === "false") throw new HttpError(403, "Your account access is disabled");
        log(db, `${s.username.toUpperCase()} signed in`, "student");
        return done(`demo.student.${s.username}`);
    }
    if (method === "post" && path === "/admin/login") {
        if (String(body.email || "").toLowerCase() !== DEMO_ADMIN.email || body.password !== DEMO_ADMIN.password)
            throw new HttpError(400, "Email or password is incorrect");
        log(db, "Admin signed in", "admin");
        return done("demo.admin");
    }
    if (method === "post" && path === "/student/register") {
        if (db.students.some((x) => x.email.toLowerCase() === String(body.email).toLowerCase()))
            throw new HttpError(400, "That email is already registered");
        if (db.students.some((x) => x.username === body.enrollment))
            throw new HttpError(400, "That enrollment number is already registered");
        db.students.push({
            name: body.name,
            username: body.enrollment,
            email: body.email,
            password: body.password,
            contact: body.contact,
            section: (body.section || "A").toUpperCase(),
            semester: Number(body.semester) || 1,
            branch: (body.branch || "IT").toUpperCase(),
            access: true,
            fees_paid: false,
            sgpi: [],
            marks: [],
            attendance: [],
            dropped: [],
            opted: [],
            notifs: [{ message: "Welcome to the student portal.", sent_time: stamp() }],
            certs: [],
            requests: [],
        });
        log(db, `${String(body.enrollment).toUpperCase()} registered`, "student");
        return done("Registered");
    }

    const me = who(db, headers);
    const s = me.student;

    // ---- student ----
    if (s) {
        switch (`${method} ${path}`) {
            case "get /student/profile":
                return {
                    name: s.name,
                    enrollment_no: s.username,
                    email: s.email,
                    contact: s.contact,
                    branch: s.branch,
                    semester: s.semester,
                    section: s.section,
                    enrolled_course: coursesFor(s.branch, s.semester),
                    sgpi: s.sgpi,
                    cgpi: cgpi(s.sgpi),
                };
            case "get /student/viewcalendar":
                return db.calendar;
            case "get /student/timetable":
                return { user: s.username, data: [{ day: timetable }] };
            case "get /student/marks":
                return { marks: marksOf(s), attendance: attendanceOf(s) };
            case "get /student/droppedcourses":
                return { dropped_courses: s.dropped };
            case "get /student/attendance":
                return attendanceOf(s);
            case "get /student/notifications":
                return { notifs_arr: [...s.notifs].reverse() };
            case "get /student/viewFacultyList": {
                const f = db.faculty.find(
                    (x) => x.branch === s.branch && Number(x.semester) === Number(s.semester) && x.section === s.section
                );
                return { faculty: f ? f.faculty : [] };
            }
            case "get /student/feestatus":
                return !!s.fees_paid;
            case "post /student/feestatus/update":
                s.fees_paid = true;
                log(db, `${s.username.toUpperCase()} paid semester fees`, "student");
                return done(true);
            case "get /student/semwise_courses":
                return semesterCourses.filter((c) => c.branch === s.branch);
            case "get /student/courseregn":
                return coursesFor(s.branch, Number(s.semester) + 1);
            case "post /student/courseregn/opted": {
                const list = coursesFor(s.branch, Number(s.semester) + 1);
                s.opted = (body.course_opted || []).map((i) => list[i]).filter(Boolean);
                s.hasOpted = true;
                log(db, `${s.username.toUpperCase()} registered for next semester`, "student");
                return done("Registered");
            }
            case "get /student/courseregn/opted/list":
                return { opted: s.opted || [], hasOpted: !!s.hasOpted };
            case "get /student/viewcertificate":
                return s.certs.length ? s.certs : "No certificates have been uploaded yet";
            case "post /student/reqDoc":
                s.requests.push({ type: body.type, at: new Date().toISOString() });
                log(db, `${s.username.toUpperCase()} requested a ${body.type || "document"}`, "student");
                return done("Request sent");
            case "post /student/send":
                log(db, `${s.username.toUpperCase()} sent a message: ${body.subject || "(no subject)"}`, "student");
                return done({ message: "Message sent" });
            default:
                throw new HttpError(404, "Not found");
        }
    }

    // ---- admin ----
    const find = (enr) => db.students.find((x) => x.username === String(enr || "").toLowerCase());
    switch (`${method} ${path}`) {
        case "get /admin/profile-all":
            return {
                enrolled_courses: semesterCourses,
                student: db.students.map(({ password, marks, attendance, notifs, certs, requests, ...rest }) => rest),
                marks: db.students.map((x) => ({
                    enrollment: x.username,
                    semester_marks: marksOf(x).map((m) => ({ course_ID: m.course_ID, marks: m.marks })),
                })),
            };
        case "post /admin/updatestudentmarks": {
            const p = body.profileData || {};
            const st = find(p.username);
            if (!st) throw new HttpError(404, "Student not found");
            st.name = p.name;
            st.contact = p.contact;
            st.access = p.access === true || p.access === "true";
            (body.enrolledCourseData || []).forEach((c, i) => {
                const m = c.marks || {};
                st.marks[i] = [m.c1, m.c2, m.c3, m.total, m.gpa].map((v) => Number(v) || 0);
            });
            log(db, `Updated record of ${st.username.toUpperCase()}`, "admin");
            return done("Updated");
        }
        case "get /admin/studentList/view":
            return db.students.map((x) => ({ name: x.name, enrollment: x.username }));
        case "get /admin/generatelogs":
            return db.logs;
        case "get /admin/notifications/view":
            return db.students.map((x) => ({ enrollment: x.username, notifs_arr: x.notifs }));
        case "post /admin/notifications": {
            const msg = ((body.notifs_arr || [])[0] || {}).message;
            const targets = body.enrollment === "all" ? db.students : [find(body.enrollment)].filter(Boolean);
            if (!targets.length) throw new HttpError(404, "Student not found");
            targets.forEach((t) => t.notifs.push({ message: msg, sent_time: stamp() }));
            log(db, `Posted an announcement to ${String(body.enrollment).toUpperCase()}`, "admin");
            return done("Sent");
        }
        case "get /admin/addFaculty/viewlist":
            return db.faculty;
        case "post /admin/addFaculty": {
            const key = (x) => `${x.branch}|${Number(x.semester)}|${x.section}`;
            const ex = db.faculty.find((x) => key(x) === key(body));
            if (ex) ex.faculty.push(...(body.faculty || []));
            else db.faculty.push({ ...body, semester: Number(body.semester) });
            log(db, `Added faculty for ${body.branch} semester ${body.semester} section ${body.section}`, "admin");
            return done("Added");
        }
        case "post /admin/getattendance": {
            const st = find(body.enrollment);
            if (!st) throw new HttpError(404, "Student not found");
            return { enrollment: st.username, subjects_attend: attendanceOf(st) };
        }
        case "post /admin/attendance": {
            const st = find(body.enrollment);
            if (!st) throw new HttpError(404, "Student not found");
            st.attendance = (body.subjects_attend || []).map((x) => Number(x.daysoutof90) || 0);
            log(db, `Updated attendance of ${st.username.toUpperCase()}`, "admin");
            return done("Saved");
        }
        case "post /cert/uploadcertificate": {
            const st = find(body.get && body.get("enrollment"));
            if (!st) throw new HttpError(404, "Student not found");
            const link = (await readFile(body.get("certpdf"))) || "/sample-certificate.pdf";
            st.certs.push({ type: body.get("type") || "certificate", link });
            log(db, `Uploaded a certificate for ${st.username.toUpperCase()}`, "admin");
            return done("Uploaded");
        }
        case "post /cal/uploadfile": {
            const link = await readFile(body.get && body.get("calpdf"));
            if (link) db.calendar = link;
            log(db, "Uploaded the academic calendar", "admin");
            return done("Uploaded");
        }
        case "post /admin/send":
            log(db, `Admin sent a message: ${body.subject || "(no subject)"}`, "admin");
            return done({ message: "Message sent" });
        default:
            throw new HttpError(404, "Not found");
    }
}

const pathOf = (url) => String(url || "").replace(/^https?:\/\/[^/]+/, "").split("?")[0];
const parse = (data) => {
    if (typeof data !== "string") return data || {};
    try {
        return JSON.parse(data);
    } catch (e) {
        return {};
    }
};
const wait = () => new Promise((r) => setTimeout(r, 120 + Math.random() * 180));

export function installDemo() {
    axios.defaults.baseURL = "";
    axios.defaults.adapter = async (config) => {
        await wait();
        const method = (config.method || "get").toLowerCase();
        try {
            const data = await route(method, pathOf(config.url), parse(config.data), config.headers || {});
            return { data, status: 200, statusText: "OK", headers: {}, config, request: {} };
        } catch (e) {
            const status = e.status || 500;
            const err = new Error(`Request failed with status code ${status}`);
            err.config = config;
            err.response = { data: e.data || e.message, status, statusText: e.data || "Error", headers: {}, config };
            throw err;
        }
    };
    const realFetch = window.fetch.bind(window);
    window.fetch = async (input, init = {}) => {
        const url = typeof input === "string" ? input : input.url;
        const path = pathOf(url);
        if (!/^\/(student|admin|cert|cal)\//.test(path)) return realFetch(input, init);
        await wait();
        try {
            const data = await route((init.method || "get").toLowerCase(), path, parse(init.body), init.headers || {});
            return new Response(JSON.stringify(data), { status: 200, headers: { "Content-Type": "application/json" } });
        } catch (e) {
            return new Response(JSON.stringify(e.data || e.message), { status: e.status || 500 });
        }
    };
}
