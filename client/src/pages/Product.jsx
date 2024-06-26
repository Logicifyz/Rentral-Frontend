// product.jsx based on model product
import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import http from '../http';
import '../App.css';

function Product() {
    const { id } = useParams();
    const [product, setProduct] = useState({
        name: "",
        description: "",
        price: 0,
        stock: 0
    });

    useEffect(() => {
        http.get(`/product/${id}`).then((res) => {
            setProduct(res.data);
        });
    }, []);

    return (
        <div className="container mx-auto p-4">
            <h1 className="text-2xl font-bold my-4">{product.name}</h1>
            <p className="mb-4">{product.description}</p>
            <p className="mb-4">Price: ${product.price}</p>
            <p className="mb-4">Stock: {product.stock}</p>
        </div>
    );

}

export default Product;

