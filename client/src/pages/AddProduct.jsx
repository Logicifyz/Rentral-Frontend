import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useFormik } from 'formik';
import * as yup from 'yup';
import http from '../http';
import '../App.css';

function AddProduct() {
    const navigate = useNavigate();
    const formik = useFormik({
        initialValues: {
            name: "",
            description: "",
            price: 0,
            stock: 0
        },
        validationSchema: yup.object({
            name: yup.string().required("Name is required"),
            description: yup.string().required("Description is required"),
            price: yup.number().required("Price is required").min(0),
            stock: yup.number().required("Stock is required").min(0)
        }),
        onSubmit: (data) => {
            data.name = data.name.trim();
            data.description = data.description.trim();
            http.post("/product", data)
                .then((res) => {
                    console.log(res.data);
                    navigate("/products");
                });
        }
    });

    return (
        <div className="container mx-auto p-4">
            <h1 className="text-2xl font-bold my-4">Add Product</h1>
            <form onSubmit={formik.handleSubmit}>
                <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700" htmlFor="name">Name</label>
                    <input
                        type="text"
                        id="name"
                        name="name"
                        className={`mt-1 block w-full p-2 border ${formik.touched.name && formik.errors.name ? 'border-red-500' : 'border-gray-300'} rounded-md`}
                        value={formik.values.name}
                        onChange={formik.handleChange}
                        onBlur={formik.handleBlur}
                    />
                    {formik.touched.name && formik.errors.name ? (
                        <p className="text-red-500 text-xs mt-1">{formik.errors.name}</p>
                    ) : null}
                </div>
                <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700" htmlFor="description">Description</label>
                    <textarea
                        id="description"
                        name="description"
                        className={`mt-1 block w-full p-2 border ${formik.touched.description && formik.errors.description ? 'border-red-500' : 'border-gray-300'} rounded-md`}
                        value={formik.values.description}
                        onChange={formik.handleChange}
                        onBlur={formik.handleBlur}
                    />
                    {formik.touched.description && formik.errors.description ? (
                        <p className="text-red-500 text-xs mt-1">{formik.errors.description}</p>
                    ) : null}
                </div>
                <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700" htmlFor="price">Price</label>
                    <input
                        type="number"
                        id="price"
                        name="price"
                        className={`mt-1 block w-full p-2 border ${formik.touched.price && formik.errors.price ? 'border-red-500' : 'border-gray-300'} rounded-md`}
                        value={formik.values.price}
                        onChange={formik.handleChange}
                        onBlur={formik.handleBlur}
                    />
                    {formik.touched.price && formik.errors.price ? (
                        <p className="text-red-500 text-xs mt-1">{formik.errors.price}</p>
                    ) : null}
                </div>
                <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700" htmlFor="stock">
                        Stock
                    </label>
                    <input
                        type="number"
                        id="stock"
                        name="stock"
                        className={`mt-1 block w-full p-2 border ${formik.touched.stock && formik.errors.stock ? 'border-red-500' : 'border-gray-300'} rounded-md`}
                        value={formik.values.stock}
                        onChange={formik.handleChange}
                        onBlur={formik.handleBlur}
                    />
                    {formik.touched.stock && formik.errors.stock ? (
                        <p className="text-red-500 text-xs mt-1">{formik.errors.stock}</p>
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

export default AddProduct;