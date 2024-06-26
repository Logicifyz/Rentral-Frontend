import React from 'react';
import { useFormik } from 'formik';
import * as yup from 'yup';
import dayjs from 'dayjs';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DatePicker, TimePicker, DateTimePicker } from '@mui/x-date-pickers';
import '../App.css';

function MyForm() {
    const formik = useFormik({
        initialValues: {
            title: 'My title',
            description: 'My description',
            price: 0,
            option: '',
            date: dayjs().add(1, 'day'),
            time: dayjs().minute(0),
            datetime: dayjs().add(1, 'day').minute(0),
            tnc: false
        },
        validationSchema: yup.object({
            title: yup.string().trim()
                .min(3, 'Title must be at least 3 characters')
                .max(100, 'Title must be at most 100 characters')
                .required('Title is required'),
            description: yup.string().trim()
                .min(3, 'Description must be at least 3 characters')
                .max(500, 'Description must be at most 500 characters')
                .required('Description is required'),
            price: yup.number().min(0).required('Price is required'),
            option: yup.string().required('Option is required'),
            date: yup.date().typeError('Invalid date').required('Date is required'),
            time: yup.date().typeError('Invalid time').required('Time is required'),
            datetime: yup.date().typeError('Invalid date time').required('Date Time is required'),
            tnc: yup.boolean().oneOf([true], 'Accept Terms & Conditions is required')
        }),
        onSubmit: (data) => {
            // create a new object for submission
            let dataToSubmit = { ...data };
            dataToSubmit.title = data.title.trim();
            dataToSubmit.description = data.description.trim();
            dataToSubmit.date = data.date.format('YYYY-MM-DD');
            dataToSubmit.time = data.time.format('HH:mm');
            console.log(dataToSubmit);
            toast.success('Form submitted successfully');
        }
    });

    return (
        <div className="container mx-auto p-4">
            <h1 className="text-2xl font-bold my-4">My Example Form</h1>
            <form onSubmit={formik.handleSubmit}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="col-span-1">
                        <label className="block text-sm font-medium text-gray-700" htmlFor="title">Title</label>
                        <input
                            type="text"
                            id="title"
                            name="title"
                            className={`mt-1 block w-full p-2 border ${formik.touched.title && formik.errors.title ? 'border-red-500' : 'border-gray-300'} rounded-md`}
                            value={formik.values.title}
                            onChange={formik.handleChange}
                            onBlur={formik.handleBlur}
                        />
                        {formik.touched.title && formik.errors.title ? (
                            <p className="text-red-500 text-xs mt-1">{formik.errors.title}</p>
                        ) : null}
                    </div>
                    <div className="col-span-1">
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
                    <div className="col-span-1">
                        <label className="block text-sm font-medium text-gray-700" htmlFor="price">Price</label>
                        <input
                            type="number"
                            id="price"
                            name="price"
                            className={`mt-1 block w-full p-2 border ${formik.touched.price && formik.errors.price ? 'border-red-500' : 'border-gray-300'} rounded-md`}
                            min="0"
                            step="0.1"
                            value={formik.values.price}
                            onChange={formik.handleChange}
                            onBlur={formik.handleBlur}
                        />
                        {formik.touched.price && formik.errors.price ? (
                            <p className="text-red-500 text-xs mt-1">{formik.errors.price}</p>
                        ) : null}
                    </div>
                    <div className="col-span-1">
                        <label className="block text-sm font-medium text-gray-700" htmlFor="option">Option</label>
                        <select
                            id="option"
                            name="option"
                            className={`mt-1 block w-full p-2 border ${formik.touched.option && formik.errors.option ? 'border-red-500' : 'border-gray-300'} rounded-md`}
                            value={formik.values.option}
                            onChange={formik.handleChange}
                            onBlur={formik.handleBlur}
                        >
                            <option value="" label="Select an option" />
                            <option value="A" label="Option A" />
                            <option value="B" label="Option B" />
                            <option value="C" label="Option C" />
                            <option value="D" label="Option D" />
                        </select>
                        {formik.touched.option && formik.errors.option ? (
                            <p className="text-red-500 text-xs mt-1">{formik.errors.option}</p>
                        ) : null}
                    </div>
                    <div className="col-span-1">
                        <label className="block text-sm font-medium text-gray-700" htmlFor="date">Select Date</label>
                        <LocalizationProvider dateAdapter={AdapterDayjs}>
                            <DatePicker
                                format="DD/MM/YYYY"
                                id="date"
                                name="date"
                                value={formik.values.date}
                                onChange={(date) => formik.setFieldValue('date', date)}
                                onBlur={() => formik.setFieldTouched('date', true)}
                                slotProps={{
                                    textField: {
                                        error: formik.touched.date && Boolean(formik.errors.date),
                                        helperText: formik.touched.date && formik.errors.date
                                    }
                                }}
                            />
                        </LocalizationProvider>
                        {formik.touched.date && formik.errors.date ? (
                            <p className="text-red-500 text-xs mt-1">{formik.errors.date}</p>
                        ) : null}
                    </div>
                    <div className="col-span-1">
                        <label className="block text-sm font-medium text-gray-700" htmlFor="time">Select Time</label>
                        <LocalizationProvider dateAdapter={AdapterDayjs}>
                            <TimePicker
                                id="time"
                                name="time"
                                value={formik.values.time}
                                onChange={(time) => formik.setFieldValue('time', time)}
                                onBlur={() => formik.setFieldTouched('time', true)}
                                slotProps={{
                                    textField: {
                                        error: formik.touched.time && Boolean(formik.errors.time),
                                        helperText: formik.touched.time && formik.errors.time
                                    }
                                }}
                            />
                        </LocalizationProvider>
                        {formik.touched.time && formik.errors.time ? (
                            <p className="text-red-500 text-xs mt-1">{formik.errors.time}</p>
                        ) : null}
                    </div>
                    <div className="col-span-1">
                        <label className="block text-sm font-medium text-gray-700" htmlFor="datetime">Select Date Time</label>
                        <LocalizationProvider dateAdapter={AdapterDayjs}>
                            <DateTimePicker
                                format="DD/MM/YYYY hh:mm A"
                                id="datetime"
                                name="datetime"
                                value={formik.values.datetime}
                                onChange={(datetime) => formik.setFieldValue('datetime', datetime)}
                                onBlur={() => formik.setFieldTouched('datetime', true)}
                                slotProps={{
                                    textField: {
                                        error: formik.touched.datetime && Boolean(formik.errors.datetime),
                                        helperText: formik.touched.datetime && formik.errors.datetime
                                    }
                                }}
                            />
                        </LocalizationProvider>
                        {formik.touched.datetime && formik.errors.datetime ? (
                            <p className="text-red-500 text-xs mt-1">{formik.errors.datetime}</p>
                        ) : null}
                    </div>
                    <div className="col-span-1">
                        <label className="block text-sm font-medium text-gray-700">
                            <input
                                type="checkbox"
                                name="tnc"
                                className="mr-2"
                                checked={formik.values.tnc}
                                onChange={formik.handleChange}
                                onBlur={formik.handleBlur}
                            />
                            I Accept Terms & Conditions
                        </label>
                        {formik.touched.tnc && formik.errors.tnc ? (
                            <p className="text-red-500 text-xs mt-1">{formik.errors.tnc}</p>
                        ) : null}
                    </div>
                </div>
                <div className="mt-4">
                    <button type="submit" className="bg-blue-500 text-white px-4 py-2 rounded-md">
                        Submit
                    </button>
                </div>
            </form>

            <ToastContainer />
        </div>
    );
}

export default MyForm;
