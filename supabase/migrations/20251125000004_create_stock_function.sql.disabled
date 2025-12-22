-- Create function to decrement stock safely
CREATE OR REPLACE FUNCTION decrement_stock(product_id UUID, quantity INTEGER)
RETURNS BOOLEAN
LANGUAGE plpgsql
AS $$
DECLARE
    current_stock INTEGER;
BEGIN
    -- Get current stock
    SELECT stock_quantity INTO current_stock
    FROM products
    WHERE id = product_id;

    -- Check if enough stock is available
    IF current_stock IS NULL OR current_stock < quantity THEN
        RETURN FALSE;
    END IF;

    -- Decrement stock
    UPDATE products
    SET stock_quantity = stock_quantity - quantity,
        updated_at = NOW()
    WHERE id = product_id;

    RETURN TRUE;
END;
$$;