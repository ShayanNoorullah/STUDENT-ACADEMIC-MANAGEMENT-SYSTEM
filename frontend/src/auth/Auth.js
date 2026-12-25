// Sign-in state survives a page refresh for the current browser tab.
const read = (k) => {
    try {
        return sessionStorage.getItem(k) === "1";
    } catch (e) {
        return false;
    }
};
const write = (k, v) => {
    try {
        if (v) sessionStorage.setItem(k, "1");
        else sessionStorage.removeItem(k);
    } catch (e) {}
};

class Auth {
    constructor() {
        this.authenticatedStudent = read("sams-student");
        this.authenticatedAdmin = read("sams-admin");
    }

    loginStudent(callback) {
        this.authenticatedStudent = true;
        write("sams-student", true);
        callback();
    }

    loginAdmin(callback) {
        this.authenticatedAdmin = true;
        write("sams-admin", true);
        callback();
    }

    logoutStudent(callback) {
        this.authenticatedStudent = false;
        write("sams-student", false);
        callback();
    }

    logoutAdmin(callback) {
        this.authenticatedAdmin = false;
        write("sams-admin", false);
        callback();
    }

    isAuthenticatedStudent() {
        return this.authenticatedStudent;
    }

    isAuthenticatedAdmin() {
        return this.authenticatedAdmin;
    }
}

export default new Auth();
