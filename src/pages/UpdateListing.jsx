import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
	getDownloadURL,
	getStorage,
	ref,
	uploadBytesResumable,
} from "firebase/storage";
import { app } from "../firebase";
import { useSelector } from "react-redux";
export default function UpdateListing() {
	const params = useParams();
	const navigate = useNavigate();
	const [error, setError] = useState(false);
	const [loading, setLoading] = useState(false);
	const { currentUser } = useSelector((state) => state.user);
	const [files, setFiles] = useState([]);
	const [formData, setFormData] = useState({
		imageUrls: [],
		name: "",
		description: "",
		address: "",
		type: "rent",
		bedrooms: 1,
		bathrooms: 1,
		regularPrice: 0,
		discountPrice: 0,
		offer: false,
		parking: false,
		furnished: false,
	});
	const [imageUploadError, setImageUploadError] = useState("");
	const [uploading, setUploading] = useState(false);
	useEffect(() => {
		const fetchListing = async () => {
			const listingId = params.listingId;
			console.log("Got the id for update", listingId);
			try {
				const res = await fetch(
					`https://plotpe-mern-project.onrender.com/api/listing/get/${listingId}`,
					{ credentials: "include" }
				);
				const data = await res.json();
				if (data.success === false) {
					return;
				}
				setFormData(data);
			} catch (err) {
				console.log("Error while updating listing");
			}
		};
		fetchListing();
	}, []);
	//console.log("formData", formData);
	const handleImageUpload = (e) => {
		if (files.length > 0 && files.length + formData.imageUrls.length <= 6) {
			setUploading(true);
			setImageUploadError("");
			const promiseArr = [];
			for (let i = 0; i < files.length; i++) {
				promiseArr.push(storeImage(files[i]));
			}
			let pr = Promise.all(promiseArr);
			pr.then((urls) => {
				console.log("pr then", urls);

				setFormData({
					...formData,
					imageUrls: formData.imageUrls.concat(urls),
				});
				setUploading(false);
				setImageUploadError("");
			}).catch((err) => {
				console.log("pr catch", err);
				setUploading(false);
				setImageUploadError("Image upload failed");
			});
		} else {
			setUploading(false);
			setImageUploadError("You can upload only upto 6 images");
		}
	};
	const storeImage = async (file) => {
		console.log("storeimag called", file);

		return new Promise((resolve, reject) => {
			const storage = getStorage(app); // get the bucket
			const fileName = new Date().getTime() + file.name; //set up the fle name
			const storageRef = ref(storage, fileName); // get the ref to the bucket
			const uploadTask = uploadBytesResumable(storageRef, file);
			uploadTask.on(
				"state_changed",
				(snapshot) => {
					const progress =
						(snapshot.bytesTransferred / snapshot.totalBytes) * 100;
					console.log("Uploaded", Math.round(progress));
				},
				(error) => {
					reject(error);
				},
				() => {
					getDownloadURL(uploadTask.snapshot.ref).then((downloadUrl) => {
						resolve(downloadUrl);
					});
				}
			);
		});
	};
	const handleImageRemove = (index) => {
		setFormData({
			...formData,
			imageUrls: formData.imageUrls.filter((_, ind) => ind !== index),
		});
	};
	const handleChange = (e) => {
		if (e.target.id == "sale" || e.target.id == "rent") {
			setFormData({ ...formData, type: e.target.id });
		}
		if (
			e.target.id == "parking" ||
			e.target.id == "furnished" ||
			e.target.id == "offer"
		) {
			setFormData({ ...formData, [e.target.id]: e.target.checked });
		}
		if (
			e.target.type == "text" ||
			e.target.type == "textarea" ||
			e.target.type == "number"
		) {
			setFormData({ ...formData, [e.target.id]: e.target.value });
		}
	};
	const handleSubmit = async (e) => {
		e.preventDefault();
		if (formData.imageUrls.length === 0) {
			setError("You must upload atleast 1 image");
			return;
		}
		if (+formData.regularPrice < +formData.discountPrice) {
			setError("Discount price must be lower than regular price");
			return;
		}
		try {
			setLoading(true);
			setError(false);
			const res = await fetch(
				`https://plotpe-mern-project.onrender.com/api/listing/update/${params.listingId}`,
				{
					method: "POST",
					headers: {
						"Content-Type": "application/json",
					},
					body: JSON.stringify({ ...formData, userRef: currentUser._id }),
					credentials: "include",
				}
			);
			const data = await res.json();
			console.log("data", data);
			setLoading(false);
			if (data.success === false) {
				setError(data.message);
				return;
			}
			navigate(`/listing/${data._id}`);
		} catch (err) {
			setError(err.message);
			setLoading(false);
		}
	};
	return (
		<main className="p-3 max-w-4xl mx-auto">
			<h1 className="text-3xl font-semibold text-center my-7">
				Update Listing{" "}
			</h1>
			<form onSubmit={handleSubmit} className="flex flex-col md:flex-row gap-6">
				<div className="flex-1 flex flex-col gap-4">
					<input
						required
						id="name"
						value={formData.name}
						onChange={handleChange}
						type="text"
						placeholder="Name"
						className="border border-slate-200 p-3 rounded-lg w-full bg-white"
					/>
					<textarea
						id="description"
						value={formData.description}
						onChange={handleChange}
						placeholder="Description"
						required
						className="border border-slate-200 p-3 rounded-lg w-full bg-white"
					></textarea>
					<input
						id="address"
						value={formData.address}
						onChange={handleChange}
						required
						type="text"
						placeholder="Address"
						className="border border-slate-200 p-3 rounded-lg w-full bg-white"
					/>
					<div className="flex gap-6 flex-wrap">
						<div className="flex gap-2">
							<input
								checked={formData.type === "sale"}
								onChange={handleChange}
								className="w-5"
								type="checkbox"
								id="sale"
							/>
							<span>Sale</span>
						</div>
						<div className="flex gap-2">
							<input
								checked={formData.type === "rent"}
								onChange={handleChange}
								className="w-5"
								type="checkbox"
								id="rent"
							/>
							<span>Rent</span>
						</div>
						<div className="flex gap-2">
							<input
								checked={formData.parking}
								onChange={handleChange}
								className="w-5"
								type="checkbox"
								id="parking"
							/>
							<span>Parking</span>
						</div>
						<div className="flex gap-2">
							<input
								checked={formData.furnished}
								onChange={handleChange}
								className="w-5"
								type="checkbox"
								id="furnished"
							/>
							<span>Furnished</span>
						</div>
						<div className="flex gap-2">
							<input
								checked={formData.offer}
								onChange={handleChange}
								className="w-5"
								type="checkbox"
								id="offer"
							/>
							<span>Offer</span>
						</div>
					</div>
					<div className="flex flex-wrap gap-6">
						<div className="flex items-center gap-2">
							<input
								className="p-3 border border-gray-300 rounded-lg bg-white"
								type="number"
								id="bedrooms"
								min="1"
								max="10"
								required
								value={formData.bedrooms}
								onChange={handleChange}
							/>
							<p>Beds</p>
						</div>
						<div className="flex items-center gap-2">
							<input
								className="p-3 border border-gray-300 rounded-lg bg-white"
								type="number"
								id="bathrooms"
								min="1"
								max="10"
								required
								value={formData.bathrooms}
								onChange={handleChange}
							/>
							<p>Baths</p>
						</div>
						<div className="flex items-center gap-2">
							<input
								className="p-3 border border-gray-300 rounded-lg bg-white"
								type="number"
								id="regularPrice"
								min="0"
								max="1000000"
								required
								value={formData.regularPrice}
								onChange={handleChange}
							/>
							<div>
								<p>Regular Price</p>
								<span className="text-xs">(₹/month)</span>
							</div>
						</div>
						<div className="flex items-center gap-2">
							<input
								className="p-3 border border-gray-300 rounded-lg bg-white"
								type="number"
								id="discountPrice"
								min="0"
								max="1000000"
								required
								value={formData.discountPrice}
								onChange={handleChange}
							/>
							<div>
								<p>Discounted Price</p>
								<span className="text-xs">(₹/month)</span>
							</div>
						</div>
					</div>
				</div>
				<div className="flex-1 flex flex-col gap-4">
					<p className="font-semibold">
						Images:
						<span className="font-normal text-gray-600 ml-2">
							The first image will be cover (max 6)
						</span>
					</p>
					<div className="flex gap-4">
						<input
							className="p-3 border border-gray-300 rounded w-full"
							type="file"
							accept="image/*"
							multiple
							onChange={(e) => {
								setFiles(e.target.files);
							}}
						/>
						<button
							className="p-3 text-green-700 border border-green-700 rounded uppercase hover:shadow-lg disabled:opacity-80"
							type="button"
							onClick={handleImageUpload}
							disabled={uploading}
						>
							{uploading ? "Uploading..." : "Upload"}
						</button>
					</div>
					<p className="text-red-700 text-sm">
						{imageUploadError && imageUploadError}
					</p>
					{/* Uploaded images list */}
					{formData.imageUrls.length > 0 &&
						formData.imageUrls.map((url, index) => {
							return (
								<div
									key={index}
									className="flex justify-between p-3 border items-center"
								>
									<img
										className="w-20 h-20 object-contain rounded-lg"
										src={url}
										alt="listing image"
									/>
									<button
										className="p-3 text-red-700 rounded-lg uppercase hover:opacity-75"
										type="button"
										onClick={() => {
											handleImageRemove(index);
										}}
									>
										Delete
									</button>
								</div>
							);
						})}
					<button
						disabled={loading || uploading}
						className="p-3 bg-slate-700 text-white rounded-lg uppercase hover:opacity-95 disabled:opacity-80"
						type="submit"
					>
						{loading ? "Updating..." : "Update Listing"}
					</button>
					{error && <p className="text-red-700 text-sm">{error}</p>}
				</div>
			</form>
		</main>
	);
}
