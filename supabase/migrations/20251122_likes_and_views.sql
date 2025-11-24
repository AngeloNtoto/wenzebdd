-- Create product_likes table
CREATE TABLE IF NOT EXISTS public.product_likes (
    user_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    product_id uuid REFERENCES public.products(id) ON DELETE CASCADE NOT NULL,
    created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
    PRIMARY KEY (user_id, product_id)
);

-- Enable RLS
ALTER TABLE public.product_likes ENABLE ROW LEVEL SECURITY;

-- Policies for product_likes
CREATE POLICY "Users can view all likes"
    ON public.product_likes FOR SELECT
    USING (true);

CREATE POLICY "Users can insert their own likes"
    ON public.product_likes FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own likes"
    ON public.product_likes FOR DELETE
    USING (auth.uid() = user_id);

-- RPC to toggle like
CREATE OR REPLACE FUNCTION public.toggle_like(p_product_id uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_user_id uuid;
    v_liked boolean;
BEGIN
    v_user_id := auth.uid();
    
    IF v_user_id IS NULL THEN
        RAISE EXCEPTION 'Not authenticated';
    END IF;

    -- Check if already liked
    IF EXISTS (SELECT 1 FROM public.product_likes WHERE user_id = v_user_id AND product_id = p_product_id) THEN
        -- Unlike
        DELETE FROM public.product_likes WHERE user_id = v_user_id AND product_id = p_product_id;
        -- Decrement product likes count
        UPDATE public.products SET likes = GREATEST(0, likes - 1) WHERE id = p_product_id;
        v_liked := false;
    ELSE
        -- Like
        INSERT INTO public.product_likes (user_id, product_id) VALUES (v_user_id, p_product_id);
        -- Increment product likes count
        UPDATE public.products SET likes = likes + 1 WHERE id = p_product_id;
        v_liked := true;
    END IF;

    RETURN v_liked;
END;
$$;

-- RPC to increment views
CREATE OR REPLACE FUNCTION public.increment_view(p_product_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    UPDATE public.products
    SET views = views + 1
    WHERE id = p_product_id;
    
    -- Optional: Log interaction if user is logged in
    IF auth.uid() IS NOT NULL THEN
        INSERT INTO public.interaction_logs (user_id, product_id, interaction_type)
        VALUES (auth.uid(), p_product_id, 'view');
    END IF;
END;
$$;
