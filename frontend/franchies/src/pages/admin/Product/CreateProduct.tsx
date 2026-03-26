import { useMemo, useState, useEffect } from 'react';
import type { FC, ChangeEvent, FormEvent } from 'react';
import type { NavigateFunction } from 'react-router-dom';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Plus, Save, Trash2 } from 'lucide-react';
import { createProduct, updateProductImage } from '@/services/productService';
import { getCategories } from '@/services/categoryService';
import ImageUploader from '@/components/product/ImageUploader';

interface Variant {
    name: string;
    price: string | number;
    default: boolean;
}

interface Category {
    id: string;
    name: string;
}

interface FormData {
    name: string;
    description: string;
    categoryId: string;
    imageUrl: string;
    variants: Variant[];
}

interface CreateProductResponse {
    id?: string;
}

const makeVariant = (isDefault: boolean = false): Variant => ({
    name: '',
    price: '',
    default: isDefault
});

const CreateProduct: FC = () => {
    const navigate: NavigateFunction = useNavigate();
    const location = useLocation();

    const basePath: string = useMemo(() => {
        if (location.pathname.startsWith('/supplier'))
            return '/supplier/products';
        return '/admin/products';
    }, [location.pathname]);

    const [saving, setSaving] = useState<boolean>(false);
    const [error, setError] = useState<string>('');
    const [categories, setCategories] = useState<Category[]>([]);

    const [formData, setFormData] = useState<FormData>({
        name: '',
        description: '',
        categoryId: '',
        imageUrl: '',
        variants: [makeVariant(true)]
    });

    useEffect(() => {
        const fetchCategories = async (): Promise<void> => {
            try {
                const data = await getCategories();
                setCategories(data);
            } catch {
                setCategories([]);
            }
        };
        void fetchCategories();
    }, []);

    const handleFieldChange = (
        event: ChangeEvent<
            HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
        >
    ): void => {
        const { name, value } = event.target;
        setFormData((prev: FormData) => ({ ...prev, [name]: value }));
    };

    const handleVariantChange = (
        index: number,
        field: keyof Variant,
        value: string | boolean
    ): void => {
        setFormData((prev: FormData) => ({
            ...prev,
            variants: prev.variants.map((variant: Variant, idx: number) => {
                if (idx !== index) return variant;
                return { ...variant, [field]: value };
            })
        }));
    };

    const setDefaultVariant = (index: number): void => {
        setFormData((prev: FormData) => ({
            ...prev,
            variants: prev.variants.map((variant: Variant, idx: number) => ({
                ...variant,
                default: idx === index
            }))
        }));
    };

    const addVariant = (): void => {
        setFormData((prev: FormData) => ({
            ...prev,
            variants: [...prev.variants, makeVariant(false)]
        }));
    };

    const removeVariant = (index: number): void => {
        setFormData((prev: FormData) => {
            const next: Variant[] = prev.variants.filter(
                (_: Variant, idx: number) => idx !== index
            );
            if (next.length === 0)
                return { ...prev, variants: [makeVariant(true)] };
            if (!next.some((variant: Variant) => variant.default))
                next[0].default = true;
            return { ...prev, variants: next };
        });
    };

    const validateForm = (): string => {
        if (!formData.name.trim()) return 'Product name is required.';
        if (!formData.categoryId.trim()) return 'Category is required.';
        if (formData.variants.length === 0)
            return 'At least one variant is required.';

        const hasInvalidVariant: boolean = formData.variants.some(
            (variant: Variant) =>
                !variant.name.trim() ||
                Number(variant.price) < 0 ||
                Number.isNaN(Number(variant.price))
        );
        if (hasInvalidVariant)
            return 'Please provide a valid variant name and non-negative price.';

        if (!formData.variants.some((variant: Variant) => variant.default))
            return 'Please choose one default variant.';

        return '';
    };

    const handleSubmit = async (
        event: FormEvent<HTMLFormElement>
    ): Promise<void> => {
        event.preventDefault();
        const validationMessage: string = validateForm();
        if (validationMessage) {
            setError(validationMessage);
            return;
        }

        setError('');
        setSaving(true);

        try {
            const payload = {
                name: formData.name.trim(),
                description: formData.description.trim(),
                categoryId: formData.categoryId.trim(),
                imageUrl: formData.imageUrl.trim(),
                variants: formData.variants.map((variant: Variant) => ({
                    name: variant.name.trim(),
                    price: Number(variant.price),
                    isDefault: Boolean(variant.default)
                }))
            };

            const created: CreateProductResponse = await createProduct(payload);
            
            if (created?.id && formData.imageUrl) {
                try {
                    await updateProductImage(created.id, formData.imageUrl.trim());
                } catch (imgErr) {
                    console.error('Failed to update product image via dedicated endpoint', imgErr);
                }
            }
            
            alert('Create product successfully!');

            if (created?.id) {
                navigate(`${basePath}/${created.id}`);
                return;
            }
            navigate(basePath);
        } catch (submitError: unknown) {
            const errorMessage =
                submitError instanceof Error
                    ? submitError.message
                    : 'Create product failed.';
            setError(errorMessage);
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className='mx-auto max-w-4xl space-y-6'>
            <div className='flex items-center gap-4'>
                <button
                    onClick={() => navigate(-1)}
                    type='button'
                    className='rounded-full p-2 transition-colors hover:bg-gray-100'
                >
                    <ArrowLeft className='h-5 w-5 text-gray-600' />
                </button>
                <h1 className='text-2xl font-bold text-gray-800'>
                    Create Product
                </h1>
            </div>

            <form
                onSubmit={handleSubmit}
                className='overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm'
            >
                <div className='space-y-6 p-6'>
                    {error ? (
                        <div className='rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700'>
                            {error}
                        </div>
                    ) : null}

                    <div>
                        <label className='mb-2 block text-sm font-medium text-gray-700'>
                            Product Name
                        </label>
                        <input
                            type='text'
                            name='name'
                            value={formData.name}
                            onChange={handleFieldChange}
                            required
                            className='w-full rounded-lg border border-gray-300 px-4 py-2.5 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500'
                            placeholder='Enter product name'
                        />
                    </div>

                    <div>
                        <label className='mb-2 block text-sm font-medium text-gray-700'>
                            Description
                        </label>
                        <textarea
                            name='description'
                            value={formData.description}
                            onChange={handleFieldChange}
                            rows={4}
                            className='w-full rounded-lg border border-gray-300 px-4 py-2.5 outline-none'
                            placeholder='Describe your product'
                        />
                    </div>

                    {/*
                     * ✅ THAY THẾ: xoá block <div> Image URL cũ (input type="text" name="imageUrl")
                     * và thay bằng ImageUploader bên dưới.
                     * Block cũ trông như này — XOÁ ĐI:
                     *
                     * <div>
                     *   <label ...>Image URL</label>
                     *   <input type="text" name="imageUrl" ... />
                     * </div>
                     */}
                    <ImageUploader
                        value={formData.imageUrl}
                        onChange={(url: string) =>
                            setFormData((prev) => ({ ...prev, imageUrl: url }))
                        }
                        accentColor='orange'
                        label='Product Image'
                    />

                    {/*
                     * ✅ SỬA: Category — đã tự động dropdown khi có categories.
                     * Code hiện tại đã đúng (có sẵn select/fallback input).
                     * Không cần sửa gì thêm ở đây.
                     */}
                    <div>
                        <label className='mb-2 block text-sm font-medium text-gray-700'>
                            Category
                        </label>
                        <select
                            name='categoryId'
                            value={formData.categoryId}
                            onChange={handleFieldChange}
                            required
                            className='w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500'
                        >
                            <option value=''>-- Select category --</option>
                            {categories.map((category: Category) => (
                                <option
                                    key={category.id}
                                    value={category.id}
                                >
                                    {category.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className='space-y-3 rounded-lg border border-gray-200 p-4'>
                        <div className='flex items-center justify-between'>
                            <h2 className='text-sm font-semibold text-gray-800'>
                                Variants
                            </h2>
                            <button
                                type='button'
                                onClick={addVariant}
                                className='inline-flex items-center gap-2 rounded-lg border border-orange-200 bg-orange-50 px-3 py-1.5 text-sm text-orange-700'
                            >
                                <Plus className='h-4 w-4' /> Add Variant
                            </button>
                        </div>

                        {formData.variants.map(
                            (variant: Variant, index: number) => (
                                <div
                                    key={`variant-${index}`}
                                    className='grid grid-cols-1 gap-3 rounded-lg border border-gray-200 p-3 md:grid-cols-12'
                                >
                                    <div className='md:col-span-4'>
                                        <label className='mb-1 block text-xs font-medium text-gray-600'>
                                            Variant Name
                                        </label>
                                        <input
                                            type='text'
                                            value={variant.name}
                                            onChange={(
                                                event: ChangeEvent<HTMLInputElement>
                                            ) =>
                                                handleVariantChange(
                                                    index,
                                                    'name',
                                                    event.target.value
                                                )
                                            }
                                            className='w-full rounded-lg border border-gray-300 px-3 py-2 text-sm'
                                            placeholder='Size M'
                                        />
                                    </div>

                                    <div className='md:col-span-3'>
                                        <label className='mb-1 block text-xs font-medium text-gray-600'>
                                            Price
                                        </label>
                                        <input
                                            type='number'
                                            min='0'
                                            step='0.01'
                                            value={variant.price}
                                            onChange={(
                                                event: ChangeEvent<HTMLInputElement>
                                            ) =>
                                                handleVariantChange(
                                                    index,
                                                    'price',
                                                    event.target.value
                                                )
                                            }
                                            className='w-full rounded-lg border border-gray-300 px-3 py-2 text-sm'
                                            placeholder='0'
                                        />
                                    </div>

                                    <div className='flex items-center gap-2 md:col-span-3 md:pt-6'>
                                        <input
                                            id={`default-${index}`}
                                            type='radio'
                                            checked={Boolean(variant.default)}
                                            onChange={() =>
                                                setDefaultVariant(index)
                                            }
                                        />
                                        <label
                                            htmlFor={`default-${index}`}
                                            className='text-sm text-gray-700'
                                        >
                                            Default
                                        </label>
                                    </div>

                                    <div className='md:col-span-2 md:pt-6 md:text-right'>
                                        <button
                                            type='button'
                                            onClick={() => removeVariant(index)}
                                            className='inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700'
                                        >
                                            <Trash2 className='h-4 w-4' />{' '}
                                            Remove
                                        </button>
                                    </div>
                                </div>
                            )
                        )}
                    </div>
                </div>

                <div className='flex justify-end gap-3 border-t border-gray-200 bg-gray-50 p-6'>
                    <button
                        type='button'
                        onClick={() => navigate(-1)}
                        className='rounded-lg border border-gray-300 bg-white px-6 py-2.5 text-gray-700 hover:bg-gray-100'
                    >
                        Cancel
                    </button>
                    <button
                        type='submit'
                        disabled={saving}
                        className='inline-flex items-center gap-2 rounded-lg bg-orange-600 px-6 py-2.5 font-medium text-white hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-70'
                    >
                        <Save className='h-4 w-4' />{' '}
                        {saving ? 'Creating...' : 'Create Product'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default CreateProduct;
