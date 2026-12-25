import React from "react";
import "./footer.css";

export default function Footer() {
    return (
        <footer className="mainfooter" role="contentinfo">
            <div className="footer-middle p-3">
                <div className="container">
                    <div className="row">
                        <div className="col-md-12">
                            <p className="text-center m-0">
                                &copy; {new Date().getFullYear()} SAMP. All
                                rights reserved.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </footer>
    );
}
