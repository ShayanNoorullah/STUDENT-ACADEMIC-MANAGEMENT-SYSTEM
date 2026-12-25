// Seed data for the hosted demo. Everything lives in the browser.
const C = (course_ID, course_Name) => ({ course_ID, course_Name });

export const semesterCourses = [
    {
        branch: "IT",
        semester: 1,
        course_list: [
            C("ICP", "Introduction to Computer Programming"),
            C("LAL", "Linear Algebra"),
            C("PPL", "Principles of Electrical Engineering"),
            C("TCS", "Technical Communication Skills"),
            C("UHV", "Universal Human Values"),
        ],
    },
    {
        branch: "IT",
        semester: 2,
        course_list: [
            C("DST", "Data Structures"),
            C("DMS", "Discrete Mathematics"),
            C("DLD", "Digital Logic Design"),
            C("PRS", "Probability and Statistics"),
            C("OOP", "Object Oriented Programming"),
        ],
    },
    {
        branch: "IT",
        semester: 3,
        course_list: [
            C("DAA", "Design and Analysis of Algorithms"),
            C("COA", "Computer Organization and Architecture"),
            C("DBM", "Database Management Systems"),
            C("TOC", "Theory of Computation"),
            C("ECO", "Engineering Economics"),
        ],
    },
    {
        branch: "IT",
        semester: 4,
        course_list: [
            C("OPS", "Operating Systems"),
            C("CNW", "Computer Networks"),
            C("SEN", "Software Engineering"),
            C("WEB", "Web Engineering"),
            C("NUM", "Numerical Methods"),
        ],
    },
    {
        branch: "IT",
        semester: 5,
        course_list: [
            C("AIN", "Artificial Intelligence"),
            C("CMD", "Compiler Design"),
            C("ISC", "Information Security"),
            C("DSC", "Distributed Systems"),
            C("HCI", "Human Computer Interaction"),
        ],
    },
    {
        branch: "IT",
        semester: 6,
        course_list: [
            C("MLG", "Machine Learning"),
            C("CCN", "Cloud Computing"),
            C("MAD", "Mobile Application Development"),
            C("DMW", "Data Mining and Warehousing"),
            C("CVP", "Computer Vision"),
            C("NLP", "Natural Language Processing"),
            C("BCT", "Blockchain Technology"),
        ],
    },
    {
        branch: "IT",
        semester: 7,
        course_list: [
            C("PRJ", "Final Year Project I"),
            C("DLN", "Deep Learning"),
            C("BDA", "Big Data Analytics"),
            C("IOT", "Internet of Things"),
        ],
    },
];

const student = (o) => ({
    access: true,
    branch: "IT",
    section: "A",
    semester: 5,
    password: "demo1234",
    fees_paid: false,
    opted: [],
    dropped: [],
    ...o,
});

export const students = [
    student({
        name: "Ayesha Khan",
        username: "iit2023014",
        email: "student@demo.edu",
        contact: "0300 1234567",
        sgpi: [3.62, 3.71, 3.55, 3.84],
        dropped: ["HCI"],
        marks: [
            [18, 17, 36, 71, 3.7],
            [16, 15, 33, 64, 3.3],
            [19, 18, 39, 76, 4.0],
            [15, 17, 31, 63, 3.0],
            [0, 0, 0, 0, 0],
        ],
        attendance: [82, 76, 88, 71, 40],
    }),
    student({
        name: "Bilal Ahmed",
        username: "iit2023027",
        email: "bilal@demo.edu",
        contact: "0321 7654321",
        section: "B",
        sgpi: [3.1, 3.25, 3.4, 3.33],
        marks: [
            [14, 15, 30, 59, 2.7],
            [17, 16, 34, 67, 3.3],
            [13, 14, 28, 55, 2.3],
            [18, 17, 37, 72, 3.7],
            [16, 15, 32, 63, 3.0],
        ],
        attendance: [74, 81, 69, 86, 78],
    }),
    student({
        name: "Sara Malik",
        username: "iit2023041",
        email: "sara@demo.edu",
        contact: "0333 2468101",
        sgpi: [3.9, 3.85, 3.92, 4.0],
        fees_paid: true,
        marks: [
            [20, 19, 39, 78, 4.0],
            [19, 18, 38, 75, 4.0],
            [18, 19, 37, 74, 3.7],
            [19, 20, 38, 77, 4.0],
            [18, 18, 36, 72, 3.7],
        ],
        attendance: [88, 85, 90, 87, 84],
    }),
    student({
        name: "Usman Tariq",
        username: "iit2023056",
        email: "usman@demo.edu",
        contact: "0345 1357913",
        section: "B",
        sgpi: [2.8, 3.0, 2.95, 3.12],
        marks: [
            [12, 13, 27, 52, 2.0],
            [14, 12, 29, 55, 2.3],
            [15, 14, 30, 59, 2.7],
            [13, 15, 28, 56, 2.3],
            [14, 13, 29, 56, 2.3],
        ],
        attendance: [65, 70, 62, 72, 68],
    }),
];

export const faculty = [
    {
        branch: "IT",
        semester: 5,
        section: "A",
        faculty: [
            { courseid: "AIN", coursename: "Artificial Intelligence", facultyname: "Dr. Hina Siddiqui" },
            { courseid: "CMD", coursename: "Compiler Design", facultyname: "Dr. Kamran Ali" },
            { courseid: "ISC", coursename: "Information Security", facultyname: "Ms. Mehwish Raza" },
            { courseid: "DSC", coursename: "Distributed Systems", facultyname: "Dr. Faisal Qureshi" },
            { courseid: "HCI", coursename: "Human Computer Interaction", facultyname: "Ms. Sana Javed" },
        ],
    },
    {
        branch: "IT",
        semester: 5,
        section: "B",
        faculty: [
            { courseid: "AIN", coursename: "Artificial Intelligence", facultyname: "Dr. Omar Farooq" },
            { courseid: "CMD", coursename: "Compiler Design", facultyname: "Dr. Kamran Ali" },
            { courseid: "ISC", coursename: "Information Security", facultyname: "Mr. Adeel Hussain" },
            { courseid: "DSC", coursename: "Distributed Systems", facultyname: "Dr. Faisal Qureshi" },
            { courseid: "HCI", coursename: "Human Computer Interaction", facultyname: "Ms. Sana Javed" },
        ],
    },
];

export const timetable = {
    Monday: ["AIN (Room 3-12)", "CMD (Room 2-04)", "ISC Lab", "Free"],
    Tuesday: ["DSC (Room 3-10)", "HCI (Room 1-07)", "AIN Lab", "Free"],
    Wednesday: ["CMD (Room 2-04)", "ISC (Room 3-12)", "Free", "DSC Lab"],
    Thursday: ["HCI (Room 1-07)", "AIN (Room 3-12)", "CMD Lab", "Free"],
    Friday: ["ISC (Room 3-12)", "DSC (Room 3-10)", "Free", "Free"],
};

export const notices = [
    "Mid-term examinations begin on Monday. The date sheet is on the notice board.",
    "Course registration for the next semester is open until Friday.",
    "Fee challans for the current semester are due by the 15th.",
];
