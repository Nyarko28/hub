import React, { useState } from 'react';

export default function KYCPage() {
  const [form, setForm] = useState({
    fullName: '',
    idNumber: '',
    document: null,
  });
  const [submitted, setSubmitted] = useState(false);

  const handleChange = e => {
    const { name, value, files } = e.target;
    setForm(f => ({
      ...f,
      [name]: files ? files[0] : value,
    }));
  };

  const handleSubmit = e => {
    e.preventDefault();
    // TODO: Send form data to backend for verification
    setSubmitted(true);
  };

  if (submitted) {
    return <div className="p-4 bg-green-100 rounded">KYC submitted! We will review your information soon.</div>;
  }

  return (
    <form className="bg-white p-4 rounded shadow mt-4 max-w-md mx-auto" onSubmit={handleSubmit}>
      <h2 className="text-lg font-bold mb-2">KYC Verification</h2>
      <div className="mb-2">
        <label className="block mb-1">Full Name</label>
        <input name="fullName" className="border rounded px-2 py-1 w-full" value={form.fullName} onChange={handleChange} required />
      </div>
      <div className="mb-2">
        <label className="block mb-1">ID Number</label>
        <input name="idNumber" className="border rounded px-2 py-1 w-full" value={form.idNumber} onChange={handleChange} required />
      </div>
      <div className="mb-2">
        <label className="block mb-1">Upload ID Document</label>
        <input name="document" type="file" className="border rounded px-2 py-1 w-full" onChange={handleChange} required />
      </div>
      <button className="bg-blue-600 text-white px-3 py-1 rounded" type="submit">Submit</button>
    </form>
  );
}
