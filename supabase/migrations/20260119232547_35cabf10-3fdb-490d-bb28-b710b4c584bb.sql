-- Create table to track credit usage by IP address
CREATE TABLE public.credit_usage (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  ip_address TEXT NOT NULL,
  credits_used INTEGER NOT NULL DEFAULT 0,
  first_credit_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create unique index on IP address for fast lookups
CREATE UNIQUE INDEX idx_credit_usage_ip ON public.credit_usage(ip_address);

-- Enable RLS (but allow public access since we're tracking by IP, not user)
ALTER TABLE public.credit_usage ENABLE ROW LEVEL SECURITY;

-- Allow all operations from edge functions (service role bypasses RLS)
-- No policies needed as edge function uses service role

-- Create function to update timestamps
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_credit_usage_updated_at
BEFORE UPDATE ON public.credit_usage
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();