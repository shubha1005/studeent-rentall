import React, { useState, useRef } from "react";
import { useLocation } from "react-router-dom";
import SignatureCanvas from "react-signature-canvas";
import SignaturePad from "react-signature-pad-wrapper";
import axios from "axios";

function ContractGenerator() {
  const location = useLocation();
  const property = location.state?.property;   // 👈 property StudentDashboard se aayegi
  const sigRef = useRef(null);                 // 👈 Signature ref

  const [form, setForm] = useState({
    landlordName: "",
    landlordEmail: "",
    tenantName: "",
    tenantEmail: "",
    startDate: "",
    endDate: "",
    deposit: "",
    paymentSchedule: "monthly",
    clauses: "",
    sendEmail: false,
  });

  const [loading, setLoading] = useState(false);

  if (!property) {
    return (
      <div className="p-6 text-red-600">
        ❌ No property selected. Please go back and choose a property first.
      </div>
    );
  }

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === "checkbox" ? checked : value });
  };

  const handleGenerate = async () => {
    try {
      setLoading(true);

      let sigDataUrl = null;
      if (sigRef.current && !sigRef.current.isEmpty()) {
        sigDataUrl = sigRef.current.getTrimmedCanvas().toDataURL("image/png");
      }

      const payload = {
        landlord: { name: form.landlordName, email: form.landlordEmail },
        tenant: { name: form.tenantName, email: form.tenantEmail },
        property: {
          id: property._id,
          title: property.title,
          address: property.address,
          rent: property.rent,
        },
        startDate: form.startDate,
        endDate: form.endDate,
        deposit: Number(form.deposit || 0),
        paymentSchedule: form.paymentSchedule,
        clauses: form.clauses,
        signatureDataUrl: sigDataUrl,
        sendEmail: form.sendEmail,
      };

      const res = await axios.post(
        "http://localhost:5000/api/contracts/generate",
        payload,
        {
          headers: { "Content-Type": "application/json" },
          responseType: "blob",
        }
      );

      const file = new Blob([res.data], { type: "application/pdf" });
      const fileURL = URL.createObjectURL(file);
      window.open(fileURL);
    } catch (err) {
      console.error("❌ Contract generation error:", err);
      alert("Failed to generate contract. Check server logs.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <h2 className="text-2xl font-bold mb-4">📄 Contract Generator</h2>

      {/* Property Info */}
      <div className="border p-4 rounded mb-6 bg-gray-50">
        <h3 className="font-semibold text-lg">{property.title}</h3>
        <p>{property.address}</p>
        <p>₹{property.rent} / month</p>
      </div>

      {/* Form */}
      <div className="grid gap-4">
        <input
          type="text"
          name="landlordName"
          placeholder="Landlord Name"
          value={form.landlordName}
          onChange={handleChange}
          className="border p-2 rounded"
        />
        <input
          type="email"
          name="landlordEmail"
          placeholder="Landlord Email"
          value={form.landlordEmail}
          onChange={handleChange}
          className="border p-2 rounded"
        />

        <input
          type="text"
          name="tenantName"
          placeholder="Tenant Name"
          value={form.tenantName}
          onChange={handleChange}
          className="border p-2 rounded"
        />
        <input
          type="email"
          name="tenantEmail"
          placeholder="Tenant Email"
          value={form.tenantEmail}
          onChange={handleChange}
          className="border p-2 rounded"
        />

        <div className="flex gap-4">
          <input
            type="date"
            name="startDate"
            value={form.startDate}
            onChange={handleChange}
            className="border p-2 rounded flex-1"
          />
          <input
            type="date"
            name="endDate"
            value={form.endDate}
            onChange={handleChange}
            className="border p-2 rounded flex-1"
          />
        </div>

        <input
          type="number"
          name="deposit"
          placeholder="Security Deposit (₹)"
          value={form.deposit}
          onChange={handleChange}
          className="border p-2 rounded"
        />

        <select
          name="paymentSchedule"
          value={form.paymentSchedule}
          onChange={handleChange}
          className="border p-2 rounded"
        >
          <option value="monthly">Monthly</option>
          <option value="quarterly">Quarterly</option>
          <option value="yearly">Yearly</option>
        </select>

        <textarea
          name="clauses"
          placeholder="Additional Clauses (optional)"
          value={form.clauses}
          onChange={handleChange}
          className="border p-2 rounded"
        />

        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            name="sendEmail"
            checked={form.sendEmail}
            onChange={handleChange}
          />
          Send contract via email
        </label>
      </div>

      {/* Signature */}
      <div className="mt-6">
        <p className="font-semibold">Tenant Signature:</p>
        <SignatureCanvas
          ref={sigRef}
          penColor="black"
          canvasProps={{ width: 500, height: 150, className: "border rounded" }}
        />
        <button
          onClick={() => sigRef.current.clear()}
          className="mt-2 px-3 py-1 bg-gray-500 text-white rounded"
        >
          Clear
        </button>
      </div>

      {/* Generate Button */}
      <div className="mt-6">
        <button
          onClick={handleGenerate}
          disabled={loading}
          className="px-6 py-2 bg-green-600 text-white rounded disabled:opacity-50"
        >
          {loading ? "Generating..." : "Generate Contract"}
        </button>
      </div>
    </div>
  );
}

export default ContractGenerator;







// import React, { useState, useRef } from "react";
// import { useLocation } from "react-router-dom";
// import SignatureCanvas from "react-signature-canvas";

// import axios from "axios";

// function ContractGenerator() {
//   const location = useLocation();
//   const property = location.state?.property;   // 👈 StudentDashboard se pass hua

//   const [form, setForm] = useState({
//     landlordName: "",
//     landlordEmail: "",
//     tenantName: "",
//     tenantEmail: "",
//     startDate: "",
//     endDate: "",
//     deposit: "",
//     paymentSchedule: "monthly",
//     clauses: "",
//     sendEmail: false,
//   });

//   const [loading, setLoading] = useState(false);
//   const sigRef = useRef(null);

//   if (!property) {
//     return (
//       <div className="p-6 text-red-600">
//         ❌ No property selected. Please go back and choose a property first.
//       </div>
//     );
//   }

//   const clearSignature = () => sigRef.current.clear();

//   const handleChange = (e) => {
//     const { name, value, type, checked } = e.target;
//     setForm({ ...form, [name]: type === "checkbox" ? checked : value });
//   };

//   const handleGenerate = async () => {
//     try {
//       setLoading(true);
//       const sigDataUrl = sigRef.current
//         ? sigRef.current.getTrimmedCanvas().toDataURL("image/png")
//         : null;

//       const payload = {
//         landlord: { name: form.landlordName, email: form.landlordEmail },
//         tenant: { name: form.tenantName, email: form.tenantEmail },
//         property: {
//           id: property._id,
//           title: property.title,
//           address: property.address,
//           rent: property.rent,
//         },
//         startDate: form.startDate,
//         endDate: form.endDate,
//         deposit: Number(form.deposit || 0),
//         paymentSchedule: form.paymentSchedule,
//         clauses: form.clauses,
//         signatureDataUrl: sigDataUrl,
//         sendEmail: form.sendEmail,
//       };

//       // const res = await axios.post(
//       //   "http://localhost:5000/api/contracts/generate",
//       //   payload,
//       //   { responseType: "blob" }   // 👈 backend se PDF milega
//       // );

//       const res = await axios.post(
//   "http://localhost:5000/api/contracts/generate",
//   payload,
//   {
//     headers: { "Content-Type": "application/json" },
//     responseType: "blob"
//   }
// );

//       // Open PDF in new tab
//       const file = new Blob([res.data], { type: "application/pdf" });
//       const fileURL = URL.createObjectURL(file);
//       window.open(fileURL);
//     } catch (err) {
//       console.error("❌ Contract generation error:", err);
//       alert("Failed to generate contract. Check server logs.");
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div className="p-6 max-w-3xl mx-auto">
//       <h2 className="text-2xl font-bold mb-4">📄 Contract Generator</h2>

//       {/* Property Info */}
//       <div className="border p-4 rounded mb-6 bg-gray-50">
//         <h3 className="font-semibold text-lg">{property.title}</h3>
//         <p>{property.address}</p>
//         <p>₹{property.rent} / month</p>
//       </div>

//       {/* Form */}
//       <div className="grid gap-4">
//         <input
//           type="text"
//           name="landlordName"
//           placeholder="Landlord Name"
//           value={form.landlordName}
//           onChange={handleChange}
//           className="border p-2 rounded"
//         />
//         <input
//           type="email"
//           name="landlordEmail"
//           placeholder="Landlord Email"
//           value={form.landlordEmail}
//           onChange={handleChange}
//           className="border p-2 rounded"
//         />

//         <input
//           type="text"
//           name="tenantName"
//           placeholder="Tenant Name"
//           value={form.tenantName}
//           onChange={handleChange}
//           className="border p-2 rounded"
//         />
//         <input
//           type="email"
//           name="tenantEmail"
//           placeholder="Tenant Email"
//           value={form.tenantEmail}
//           onChange={handleChange}
//           className="border p-2 rounded"
//         />

//         <div className="flex gap-4">
//           <input
//             type="date"
//             name="startDate"
//             value={form.startDate}
//             onChange={handleChange}
//             className="border p-2 rounded flex-1"
//           />
//           <input
//             type="date"
//             name="endDate"
//             value={form.endDate}
//             onChange={handleChange}
//             className="border p-2 rounded flex-1"
//           />
//         </div>

//         <input
//           type="number"
//           name="deposit"
//           placeholder="Security Deposit (₹)"
//           value={form.deposit}
//           onChange={handleChange}
//           className="border p-2 rounded"
//         />

//         <select
//           name="paymentSchedule"
//           value={form.paymentSchedule}
//           onChange={handleChange}
//           className="border p-2 rounded"
//         >
//           <option value="monthly">Monthly</option>
//           <option value="quarterly">Quarterly</option>
//           <option value="yearly">Yearly</option>
//         </select>

//         <textarea
//           name="clauses"
//           placeholder="Additional Clauses (optional)"
//           value={form.clauses}
//           onChange={handleChange}
//           className="border p-2 rounded"
//         />

//         <label className="flex items-center gap-2">
//           <input
//             type="checkbox"
//             name="sendEmail"
//             checked={form.sendEmail}
//             onChange={handleChange}
//           />
//           Send contract via email
//         </label>
//       </div>

//       {/* Signature */}
//       <div className="mt-6">
//         <p className="font-semibold">Tenant Signature:</p>
//         <SignatureCanvas
//           ref={sigRef}
//           penColor="black"
//           canvasProps={{ width: 500, height: 150, className: "border rounded" }}
//         />
//         <button
//           onClick={clearSignature}
//           className="mt-2 px-3 py-1 bg-gray-500 text-white rounded"
//         >
//           Clear
//         </button>
//       </div>

//       {/* Generate Button */}
//       <div className="mt-6">
//         <button
//           onClick={handleGenerate}
//           disabled={loading}
//           className="px-6 py-2 bg-green-600 text-white rounded disabled:opacity-50"
//         >
//           {loading ? "Generating..." : "Generate Contract"}
//         </button>
//       </div>
//     </div>
//   );
// }

// export default ContractGenerator;




// // client/src/pages/ContractGenerator.js
// import React, { useRef, useState } from "react";
// import SignatureCanvas from "react-signature-canvas";
// import axios from "axios";

// function ContractGenerator({ selectedProperties }) {
//   // selectedProperties: array of property objects (id, title, address, rent)
//   const sigRef = useRef();
//   const [form, setForm] = useState({
//     landlordName: "",
//     landlordEmail: "",
//     tenantName: "",
//     tenantEmail: "",
//     startDate: "",
//     endDate: "",
//     deposit: "",
//     paymentSchedule: "Monthly",
//     clauses: "",
//     sendEmail: true
//   });
//   const [loading, setLoading] = useState(false);

//   const handleGenerate = async () => {
//     const prop = selectedProperties[0]; // or allow multi; for demo use first
//     if (!prop) return alert("Select a property first.");

//     // capture signature as dataURL
//     const sigDataUrl = sigRef.current?.toDataURL();
//     if (!sigDataUrl) return alert("Please provide signature.");

//     setLoading(true);
//     try {
//       const payload = {
//         landlord: { name: form.landlordName, email: form.landlordEmail },
//         tenant: { name: form.tenantName, email: form.tenantEmail },
//         property: { id: prop._id, title: prop.title, address: prop.address, rent: prop.rent },
//         startDate: form.startDate,
//         endDate: form.endDate,
//         deposit: Number(form.deposit || 0),
//         paymentSchedule: form.paymentSchedule,
//         clauses: form.clauses,
//         signatureDataUrl: sigDataUrl,
//         sendEmail: form.sendEmail
//       };

//       const res = await axios.post("/api/contract/generate", payload, {
//         responseType: "blob" // we expect PDF blob
//       });

//       // Create blob URL and open in new tab
//       const blob = new Blob([res.data], { type: "application/pdf" });
//       const url = window.URL.createObjectURL(blob);
//       window.open(url, "_blank");

//     } catch (err) {
//       console.error(err);
//       alert("Contract generation failed: " + (err.response?.data?.msg || err.message));
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div className="p-4">
//       <h2 className="text-xl font-bold mb-3">Contract Generator</h2>

//       <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//         <div className="card p-3">
//           <h3 className="font-semibold">Parties</h3>
//           <input placeholder="Landlord name" value={form.landlordName} onChange={e=>setForm({...form, landlordName:e.target.value})} className="border p-2 w-full mb-2" />
//           <input placeholder="Landlord email" value={form.landlordEmail} onChange={e=>setForm({...form, landlordEmail:e.target.value})} className="border p-2 w-full mb-2" />
//           <input placeholder="Tenant name" value={form.tenantName} onChange={e=>setForm({...form, tenantName:e.target.value})} className="border p-2 w-full mb-2" />
//           <input placeholder="Tenant email" value={form.tenantEmail} onChange={e=>setForm({...form, tenantEmail:e.target.value})} className="border p-2 w-full mb-2" />
//         </div>

//         <div className="card p-3">
//           <h3 className="font-semibold">Term & Payment</h3>
//           <input type="date" value={form.startDate} onChange={e=>setForm({...form, startDate:e.target.value})} className="border p-2 w-full mb-2" />
//           <input type="date" value={form.endDate} onChange={e=>setForm({...form, endDate:e.target.value})} className="border p-2 w-full mb-2" />
//           <input placeholder="Deposit" value={form.deposit} onChange={e=>setForm({...form, deposit:e.target.value})} className="border p-2 w-full mb-2" />
//           <select value={form.paymentSchedule} onChange={e=>setForm({...form, paymentSchedule:e.target.value})} className="border p-2 w-full mb-2">
//             <option>Monthly</option>
//             <option>Quarterly</option>
//             <option>Yearly</option>
//           </select>
//         </div>
//       </div>

//       <div className="mt-4">
//         <h4 className="font-medium">Clauses / Special Terms</h4>
//         <textarea value={form.clauses} onChange={e=>setForm({...form, clauses: e.target.value})} className="border p-2 w-full" rows={4} />
//       </div>

//       <div className="mt-4">
//         <h4 className="font-medium">Tenant Signature</h4>
//         <div style={{ border: "1px solid #ddd", width: 400, height: 120 }}>
//           <SignatureCanvas ref={sigRef} penColor="black" canvasProps={{width: 400, height: 120, className: 'sigCanvas'}} />
//         </div>
//         <div className="mt-2">
//           <button onClick={() => sigRef.current.clear()} className="px-3 py-1 bg-gray-200 rounded mr-2">Clear</button>
//         </div>
//       </div>

//       <div className="mt-4">
//         <label className="mr-2"><input type="checkbox" checked={form.sendEmail} onChange={e=>setForm({...form, sendEmail: e.target.checked})} /> Send email to parties</label>
//       </div>

//       <div className="mt-4">
//         <button onClick={handleGenerate} className="px-4 py-2 bg-blue-600 text-white rounded" disabled={loading}>
//           {loading ? "Generating..." : "Generate Contract (PDF)"}
//         </button>
//       </div>
//     </div>
//   );
// }

// export default ContractGenerator;
