-- Product images are stored in D1 (store_images.data_base64) rather than as static
-- web assets. Remove legacy static-path seed rows so fresh databases do not reference
-- files that no longer exist in the repository.
DELETE FROM store_images WHERE static_path LIKE '/img/store-%';
