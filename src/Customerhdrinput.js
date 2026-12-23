import React, { useState, useEffect, useRef } from "react";
import "./input.css";
import "bootstrap/dist/css/bootstrap.min.css";
import Select from "react-select";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import LoadingScreen from "./Loading";

const config = require("./Apiconfig");

function CustomerHdrInput({ open, handleClose }) {
  const [customer_code, setcustomer_code] = useState("");
  const [customer_name, setcustomer_name] = useState("");
  const [status, setstatus] = useState("");
  const [panno, setpanno] = useState("");
  const [customer_gst_no, setcustomer_gst_no] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("");
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);
  const [statusdrop, setStatusdrop] = useState([]);
  const [isAutoCode, setIsAutoCode] = useState(false); // Auto / Manual flag

  const code = useRef(null);
  const Name = useRef(null);
  const Status = useRef(null);
  const PanNo = useRef(null);
  const GSTNo = useRef(null);

  const clearInputFields = () => {
    setcustomer_code("");
    setcustomer_name("");
    setstatus("");
    setSelectedStatus("");
    setcustomer_gst_no("");
    setpanno("");
    setError(false);
  };

  // Status dropdown fetch
  useEffect(() => {
    const company_code = sessionStorage.getItem("selectedCompanyCode");
    fetch(`${config.apiBaseUrl}/status`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ company_code }),
    })
      .then((data) => data.json())
      .then((val) => setStatusdrop(val))
      .catch((err) => console.error("Error fetching status:", err));
  }, []);

  // Code generation mode fetch (runs whenever modal opens)
  useEffect(() => {
    if (!open) return;

    const company_code = sessionStorage.getItem("selectedCompanyCode");
    fetch(`${config.apiBaseUrl}/getCodeGeneration`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        company_code,
        Screen_Type: "Customer Code", 
      }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          const isAuto = data[0]?.code_generation === "Auto";
          setIsAutoCode(isAuto);
          if (isAuto) {
            setcustomer_code(""); 
          }
        } else {
          setIsAutoCode(false);
        }
      })
      .catch((err) => {
        console.error("Error fetching code generation:", err);
        setIsAutoCode(false);
      });
  }, [open]);

  const filteredOptionStatus = statusdrop.map((option) => ({
    value: option.attributedetails_name,
    label: option.attributedetails_name,
  }));

  const handleChangeStatus = (selected) => {
    setSelectedStatus(selected);
    setstatus(selected ? selected.value : "");
  };

  const handleInsert = async () => {
    // Auto mode-la customer_code required illa; Manual mode-la required
    const isCodeMissing = !isAutoCode && !customer_code.trim();
    if (isCodeMissing || !customer_name.trim() || !status) {
      setError(true);
      toast.warning("Error: Missing required fields");
      return;
    }

    setError(false);
    setLoading(true);
    try {
      const response = await fetch(`${config.apiBaseUrl}/addcustomerhdr`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          company_code: sessionStorage.getItem("selectedCompanyCode"),
          customer_code: isAutoCode ? "" : customer_code,
          customer_name,
          status,
          panno,
          customer_gst_no,
          created_by: sessionStorage.getItem("selectedUserCode"),
        }),
      });

      if (response.ok) {
        toast.success("Data inserted successfully!");
        clearInputFields();
      } else {
        const errorResponse = await response.json();
        console.error(errorResponse.message);
        toast.warning(errorResponse.message);
      }
    } catch (err) {
      console.error("Error inserting data:", err);
      toast.error("Error inserting data: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e, nextFieldRef) => {
    if (e.key === "Enter") {
      e.preventDefault();
      if (nextFieldRef && nextFieldRef.current) {
        nextFieldRef.current.focus();
      }
    }
  };

  return (
    <div>
      {open && (
        <fieldset>
          {/* Desktop View */}
          <div className="purbut">
            {loading && <LoadingScreen />}
            <div
              className="purbut modal popupadj popup mt-5"
              tabIndex="-1"
              role="dialog"
              style={{ display: "block", backgroundColor: "rgba(0,0,0,0.5)" }}
            >
              <div className="modal-dialog modal-xl px-4 p-3" role="document">
                <div className="modal-content">
                  <div className="row justify-content-center">
                    <div className="col-md-12 text-center">
                      <div className="p-0 bg-body-tertiary">
                        <div className="purbut mb-0 d-flex justify-content-between">
                          <h1 align="left" className="purbut">
                            Add Customer Hdr
                          </h1>
                          <button
                            onClick={handleClose}
                            className="purbut btn btn-danger shadow-none rounded-0 h-70 fs-5"
                            title="Close"
                          >
                            <i className="fa-solid fa-xmark"></i>
                          </button>
                        </div>
                      </div>
                    </div>

                    <div>
                      <div className="row p-3">
                        <div className="col-md-3 form-group">
                          <div className="exp-form-floating">
                            <div className="d-flex justify-content-start">
                              <div>
                                <label
                                  htmlFor="cuscode"
                                  className={`exp-form-labels ${
                                    error && !isAutoCode && !customer_code
                                      ? "text-danger"
                                      : ""
                                  }`}
                                >
                                  Customer Code
                                </label>
                              </div>
                              {!isAutoCode && (
                                <div>
                                  <span className="text-danger">*</span>
                                </div>
                              )}
                            </div>
                            <input
                              id="cuscode"
                              className="exp-input-field form-control"
                              type="text"
                              placeholder={isAutoCode ? "Auto Generated" : ""}
                              title={
                                isAutoCode
                                  ? "Customer code will be auto generated"
                                  : "Please enter the customer code"
                              }
                              value={customer_code}
                              onChange={(e) => setcustomer_code(e.target.value)}
                              maxLength={18}
                              ref={code}
                              disabled={isAutoCode}
                              onKeyDown={(e) => handleKeyDown(e, Name)}
                            />
                          </div>
                        </div>

                        <div className="col-md-3 form-group">
                          <div className="exp-form-floating">
                            <div className="d-flex justify-content-start">
                              <div>
                                <label
                                  htmlFor="cusname"
                                  className={`exp-form-labels ${
                                    error && !customer_name ? "text-danger" : ""
                                  }`}
                                >
                                  Customer Name
                                </label>
                              </div>
                              <div>
                                <span className="text-danger">*</span>
                              </div>
                            </div>
                            <input
                              id="cusname"
                              className="exp-input-field form-control"
                              type="text"
                              placeholder=""
                              title="Please enter the customer name"
                              value={customer_name}
                              onChange={(e) => setcustomer_name(e.target.value)}
                              maxLength={250}
                              ref={Name}
                              onKeyDown={(e) => handleKeyDown(e, Status)}
                            />
                          </div>
                        </div>

                        <div className="col-md-3 form-group">
                          <div className="exp-form-floating">
                            <div className="d-flex justify-content-start">
                              <div>
                                <label
                                  htmlFor="status"
                                  className={`exp-form-labels ${
                                    error && !status ? "text-danger" : ""
                                  }`}
                                >
                                  Status
                                </label>
                              </div>
                              <div>
                                <span className="text-danger">*</span>
                              </div>
                            </div>
                            <div title="Select the Status">
                              <Select
                                id="status"
                                value={selectedStatus}
                                onChange={handleChangeStatus}
                                options={filteredOptionStatus}
                                className="exp-input-field"
                                classNamePrefix="react-select"
                                placeholder=""
                                ref={Status}
                                onKeyDown={(e) => handleKeyDown(e, PanNo)}
                              />
                            </div>
                          </div>
                        </div>

                        <div className="col-md-3 form-group">
                          <div className="exp-form-floating">
                            <label htmlFor="panno" className="exp-form-labels">
                              PAN No
                            </label>
                            <input
                              id="panno"
                              className="exp-input-field form-control"
                              type="text"
                              placeholder=""
                              title="Please enter the Pan number"
                              value={panno}
                              onChange={(e) => setpanno(e.target.value)}
                              maxLength={18}
                              ref={PanNo}
                              onKeyDown={(e) => handleKeyDown(e, GSTNo)}
                            />
                          </div>
                        </div>

                        <div className="col-md-3 form-group">
                          <div className="exp-form-floating">
                            <label
                              htmlFor="cusgstno"
                              className="exp-form-labels"
                            >
                              GST No
                            </label>
                            <input
                              id="cusgstno"
                              className="exp-input-field form-control"
                              type="text"
                              placeholder=""
                              title="Please enter the GST number"
                              value={customer_gst_no}
                              onChange={(e) =>
                                setcustomer_gst_no(e.target.value)
                              }
                              maxLength={15}
                              ref={GSTNo}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                  handleInsert();
                                }
                              }}
                            />
                          </div>
                        </div>

                        <div className="col-md-3 form-group">
                          <button
                            onClick={handleInsert}
                            className="mt-4"
                            title="Save"
                          >
                            <i className="fa-solid fa-floppy-disk"></i>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Mobile View */}
          <div className="mobileview">
            <div
              className="modal mt-5"
              tabIndex="-1"
              role="dialog"
              style={{ display: "block", backgroundColor: "rgba(0,0,0,0.5)" }}
            >
              <div
                className="modal-dialog modal-xl ps-4 pe-4 p-1"
                role="document"
              >
                <div className="modal-content">
                  <div>
                    <div className="col-md-12">
                      <div className="col-md-12 text-center">
                        <div className="mb-0 rounded-0 d-flex justify-content-between">
                          <div className="mb-0 d-flex justify-content-start">
                            <h1 className="h1">Add Customer Hdr</h1>
                          </div>
                          <div className="mb-0 d-flex justify-content-end">
                            <button
                              onClick={handleClose}
                              className="closebtn2"
                              title="Close"
                            >
                              <i className="fa-solid fa-xmark"></i>
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div>
                      <div className="row p-3">
                        <div className="col-md-3 form-group">
                          <div className="exp-form-floating">
                            <div className="d-flex justify-content-start">
                              <div>
                                <label
                                  htmlFor="cuscode-mobile"
                                  className={`exp-form-labels ${
                                    error && !isAutoCode && !customer_code
                                      ? "text-danger"
                                      : ""
                                  }`}
                                >
                                  Customer Code
                                </label>
                              </div>
                              {!isAutoCode && (
                                <div>
                                  <span className="text-danger">*</span>
                                </div>
                              )}
                            </div>
                            <input
                              id="cuscode-mobile"
                              className="exp-input-field form-control"
                              type="text"
                              placeholder={isAutoCode ? "Auto Generated" : ""}
                              title={
                                isAutoCode
                                  ? "Customer code will be auto generated"
                                  : "Please enter the customer code"
                              }
                              value={customer_code}
                              onChange={(e) => setcustomer_code(e.target.value)}
                              maxLength={18}
                              disabled={isAutoCode}
                            />
                          </div>
                        </div>

                        <div className="col-md-3 form-group">
                          <div className="exp-form-floating">
                            <div className="d-flex justify-content-start">
                              <div>
                                <label
                                  htmlFor="cusname-mobile"
                                  className={`exp-form-labels ${
                                    error && !customer_name ? "text-danger" : ""
                                  }`}
                                >
                                  Customer Name
                                </label>
                              </div>
                              <div>
                                <span className="text-danger">*</span>
                              </div>
                            </div>
                            <input
                              id="cusname-mobile"
                              className="exp-input-field form-control"
                              type="text"
                              placeholder=""
                              title="Please enter the customer name"
                              value={customer_name}
                              onChange={(e) => setcustomer_name(e.target.value)}
                              maxLength={250}
                            />
                          </div>
                        </div>

                        <div className="col-md-3 form-group">
                          <div className="exp-form-floating">
                            <div className="d-flex justify-content-start">
                              <div>
                                <label
                                  htmlFor="status-mobile"
                                  className={`exp-form-labels ${
                                    error && !status ? "text-danger" : ""
                                  }`}
                                >
                                  Status
                                </label>
                              </div>
                              <div>
                                <span className="text-danger">*</span>
                              </div>
                            </div>
                            <Select
                              id="status-mobile"
                              value={selectedStatus}
                              onChange={handleChangeStatus}
                              options={filteredOptionStatus}
                              className="exp-input-field"
                              placeholder=""
                            />
                          </div>
                        </div>

                        <div className="col-md-3 form-group">
                          <div className="exp-form-floating">
                            <label
                              htmlFor="panno-mobile"
                              className="exp-form-labels"
                            >
                              Pan No
                            </label>
                            <input
                              id="panno-mobile"
                              className="exp-input-field form-control"
                              type="text"
                              placeholder=""
                              title="Please enter the Pan number"
                              value={panno}
                              onChange={(e) => setpanno(e.target.value)}
                              maxLength={18}
                            />
                          </div>
                        </div>

                        <div className="col-md-3 form-group">
                          <div className="exp-form-floating">
                            <label
                              htmlFor="cusgstno-mobile"
                              className="exp-form-labels"
                            >
                              GST No
                            </label>
                            <input
                              id="cusgstno-mobile"
                              className="exp-input-field form-control"
                              type="text"
                              placeholder=""
                              title="Please enter the GST number"
                              value={customer_gst_no}
                              onChange={(e) =>
                                setcustomer_gst_no(e.target.value)
                              }
                              maxLength={15}
                            />
                          </div>
                        </div>

                        <div className="col-md-3 form-group d-flex justify-content-end">
                          <button
                            onClick={handleInsert}
                            className="mt-4"
                            title="Save"
                          >
                            Save
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </fieldset>
      )}
    </div>
  );
}

export default CustomerHdrInput;