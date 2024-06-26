import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useFormik } from 'formik';
import * as yup from 'yup';
import http from '../http';
import '../App.css';

function AddReview() {
    const navigate = useNavigate();

    const formik = useFormik({
        initialValues: {
            username: "",
            stars: 0,
            description: ""
        },
        validationSchema: yup.object({
            username: yup.string().required("Username is required"),
            stars: yup.number().required("Stars is required").min(1).max(5),
            description: yup.string().required("Description is required")
        }),
        onSubmit: (data) => {
            data.title = data.title.trim();
            data.description = data.description.trim();
            http.post("/review", data)
                .then((res) => {
                    console.log(res.data);
                    navigate("/reviews");
                });
        }
    });

    return (
        <div className="container mx-auto p-4">
            <h1 className="text-2xl font-bold my-4">Add Review</h1>
            <form onSubmit={formik.handleSubmit}>
                <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700" htmlFor="username">Username</label>
                    <input
                        type="text"
                        id="username"
                        name="username"
                        className={`mt-1 block w-full p-2 border ${formik.touched.username && formik.errors.username ? 'border-red-500' : 'border-gray-300'} rounded-md`}
                        value={formik.values.username}
                        onChange={formik.handleChange}
                        onBlur={formik.handleBlur}
                    />
                    {formik.touched.username && formik.errors.username ? (
                        <p className="text-red-500 text-xs mt-1">{formik.errors.username}</p>
                    ) : null}
                </div>
                <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700" htmlFor="stars">Stars</label>
                    <input
                        type="number"
                        id="stars"
                        name="stars"
                        className={`mt-1 block w-full p-2 border ${formik.touched.stars && formik.errors.stars ? 'border-red-500' : 'border-gray-300'} rounded-md`}
                        value={formik.values.stars}
                        onChange={formik.handleChange}
                        onBlur={formik.handleBlur}
                    />
                    {formik.touched.stars && formik.errors.stars ? (
                        <p className="text-red-500 text-xs mt-1">{formik.errors.stars}</p>
                    ) : null}
                </div>
                <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700" htmlFor="description">Description</label>
                    <textarea
                        id="description"
                        name="description"
                        rows="4"
                        className={`mt-1 block w-full p-2 border ${formik.touched.description && formik.errors.description ? 'border-red-500' : 'border-gray-300'} rounded-md`}
                        value={formik.values.description}
                        onChange={formik.handleChange}
                        onBlur={formik.handleBlur}
                    />
                    {formik.touched.description && formik.errors.description ? (
                        <p className="text-red-500 text-xs mt-1">{formik.errors.description}</p>
                    ) : null}
                </div>
                <div className="mt-4">
                    <button type="submit" className="bg-blue-500 text-white px-4 py-2 rounded-md">
                        Add
                    </button>
                </div>
            </form>
        </div>
    );
}

export default AddReview;
