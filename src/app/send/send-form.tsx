'use client';

import { useState, useTransition, useMemo, useEffect } from 'react';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { BusFront, ArrowLeft, ArrowRight, Loader2, CheckCircle, Package, Route, Sparkles, Wand2 } from 'lucide-react';
import { ERickshawIcon } from '@/components/icons/erickshaw';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { getCostEstimation } from './actions';
import { useToast } from '@/hooks/use-toast';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import { useRouter } from 'next/navigation';

const sendParcelSchema = z.object({
  deliveryMode: z.enum(['Intercity', 'Intracity'], {
    required_error: 'Please select a delivery mode.',
  }),
  parcelName: z.string().min(2, 'Parcel name must be at least 2 characters.'),
  weightKg: z.coerce.number().positive('Weight must be a positive number.'),
  lengthCm: z.coerce.number().positive('Length must be positive.'),
  widthCm: z.coerce.number().positive('Width must be positive.'),
  heightCm: z.coerce.number().positive('Height must be positive.'),
  pickupLocation: z.string().min(1, 'Please select a pickup location.'),
  dropLocation: z.string().min(1, 'Please select a drop-off location.'),
});

type SendParcelForm = z.infer<typeof sendParcelSchema>;
type CostEstimation = { estimatedCost: number; currency: string } | null;

const steps = [
  { id: 1, name: 'Delivery Mode', fields: ['deliveryMode'] },
  { id: 2, name: 'Parcel Details', fields: ['parcelName', 'weightKg', 'lengthCm', 'widthCm', 'heightCm'] },
  { id: 3, name: 'Select Route', fields: ['pickupLocation', 'dropLocation'] },
  { id: 4, name: 'Confirmation' },
  { id: 5, name: 'OTP' },
];

const mockRoutes = {
  Intercity: [
    { name: 'City A Bus Terminal', distance: 150 },
    { name: 'City B Bus Terminal', distance: 200 },
    { name: 'City C Bus Terminal', distance: 80 },
    { name: 'City D Bus Terminal', distance: 300 },
  ],
  Intracity: [
    { name: 'Downtown Hub', distance: 5 },
    { name: 'Uptown Market', distance: 8 },
    { name: 'Suburban Square', distance: 12 },
    { name: 'Tech Park', distance: 15 },
  ],
};

export function SendForm() {
  const [currentStep, setCurrentStep] = useState(0);
  const [cost, setCost] = useState<CostEstimation>(null);
  const [otp, setOtp] = useState('');
  const [isEstimating, startEstimating] = useTransition();
  const { toast } = useToast();
  const router = useRouter();

  const form = useForm<SendParcelForm>({
    resolver: zodResolver(sendParcelSchema),
    mode: 'onChange',
    defaultValues: {
      deliveryMode: 'Intercity',
      parcelName: '',
      weightKg: '' as any,
      lengthCm: '' as any,
      widthCm: '' as any,
      heightCm: '' as any,
      pickupLocation: '',
      dropLocation: '',
    },
  });

  const { trigger, getValues, watch } = form;
  const deliveryMode = watch('deliveryMode');
  
  const progressValue = (currentStep / (steps.length - 2)) * 100;

  type FieldName = keyof SendParcelForm;

  const nextStep = async () => {
    const fields = steps[currentStep].fields;
    const output = await trigger(fields as FieldName[], { shouldFocus: true });

    if (!output) return;

    if (currentStep < steps.length - 2) {
      if(currentStep === 2) { // After route selection
        handleCostEstimation();
      }
      setCurrentStep((step) => step + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep((step) => step - 1);
    }
  };

  const handleCostEstimation = () => {
    const { deliveryMode, weightKg, pickupLocation, dropLocation } = getValues();
    const routeData = mockRoutes[deliveryMode];
    const pickup = routeData.find(r => r.name === pickupLocation);
    const drop = routeData.find(r => r.name === dropLocation);

    if(!pickup || !drop) return;
    
    // Simple distance calculation for mock purposes
    const distanceKm = Math.abs(pickup.distance - drop.distance);
    if(distanceKm === 0) return;

    startEstimating(async () => {
      const result = await getCostEstimation({ deliveryMode, weightKg, distanceKm });
      if (result.success && result.data) {
        setCost(result.data);
      } else {
        toast({
          variant: 'destructive',
          title: 'Error',
          description: result.error,
        });
      }
    });
  };

  const generateOtp = () => {
    const newOtp = Math.floor(100000 + Math.random() * 900000).toString();
    setOtp(newOtp);
    setCurrentStep((step) => step + 1);
  }
  
  const finishFlow = () => {
    const trackingId = `SR-${Date.now()}`;
    router.push(`/track/${trackingId}`);
  };

  const busImage = useMemo(() => PlaceHolderImages.find(p => p.id === 'bus-delivery'), []);
  const erickshawImage = useMemo(() => PlaceHolderImages.find(p => p.id === 'erickshaw-delivery'), []);


  return (
    <Card className="mt-8">
      <CardHeader>
        <Progress value={progressValue} className="mb-4 h-2" />
        <CardTitle>{steps[currentStep].name}</CardTitle>
        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            {currentStep === 0 && <CardDescription>How far do you want to send your parcel?</CardDescription>}
            {currentStep === 1 && <CardDescription>Enter the details of your parcel.</CardDescription>}
            {currentStep === 2 && <CardDescription>Choose the pickup and drop-off points for your delivery.</CardDescription>}
            {currentStep === 3 && <CardDescription>Please review your delivery details below.</CardDescription>}
            {currentStep === 4 && <CardDescription>Share this OTP with the delivery agent to verify pickup.</CardDescription>}
          </motion.div>
        </AnimatePresence>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form className="space-y-6">
            <AnimatePresence mode="wait">
              {currentStep === 0 && (
                <motion.div
                  key="step0"
                  initial={{ opacity: 0, x: 50 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -50 }}
                  transition={{ duration: 0.3 }}
                >
                  <FormField
                    control={form.control}
                    name="deliveryMode"
                    render={({ field }) => (
                      <FormItem className="space-y-4">
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                          <div onClick={() => { field.onChange('Intercity'); nextStep(); }} className={cn("cursor-pointer rounded-lg border-2 bg-card p-4 transition-all hover:shadow-md", field.value === 'Intercity' ? 'border-primary ring-2 ring-primary' : 'border-border')}>
                             {busImage && <Image src={busImage.imageUrl} alt={busImage.description} data-ai-hint={busImage.imageHint} width={600} height={400} className="w-full h-32 object-cover rounded-md mb-4"/>}
                            <div className="flex items-center gap-4">
                               <BusFront className="h-10 w-10 text-primary" />
                               <div>
                                 <h3 className="font-headline font-semibold">Intercity</h3>
                                 <p className="text-sm text-muted-foreground">Bus Network</p>
                               </div>
                            </div>
                          </div>
                          <div onClick={() => { field.onChange('Intracity'); nextStep(); }} className={cn("cursor-pointer rounded-lg border-2 bg-card p-4 transition-all hover:shadow-md", field.value === 'Intracity' ? 'border-primary ring-2 ring-primary' : 'border-border')}>
                             {erickshawImage && <Image src={erickshawImage.imageUrl} alt={erickshawImage.description} data-ai-hint={erickshawImage.imageHint} width={600} height={400} className="w-full h-32 object-cover rounded-md mb-4"/>}
                             <div className="flex items-center gap-4">
                               <ERickshawIcon className="h-10 w-10 text-primary" />
                               <div>
                                 <h3 className="font-headline font-semibold">Intracity</h3>
                                 <p className="text-sm text-muted-foreground">E-Rickshaw Network</p>
                               </div>
                            </div>
                          </div>
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </motion.div>
              )}
              {currentStep === 1 && (
                <motion.div
                  key="step1"
                  initial={{ opacity: 0, x: 50 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -50 }}
                  transition={{ duration: 0.3 }}
                  className="space-y-4"
                >
                  <FormField control={form.control} name="parcelName" render={({ field }) => (<FormItem><FormLabel>Parcel Name</FormLabel><FormControl><Input placeholder="e.g., Birthday Gift" {...field} /></FormControl><FormMessage /></FormItem>)} />
                  <FormField control={form.control} name="weightKg" render={({ field }) => (<FormItem><FormLabel>Weight (kg)</FormLabel><FormControl><Input type="number" placeholder="e.g., 2.5" {...field} /></FormControl><FormMessage /></FormItem>)} />
                  <div className="grid grid-cols-3 gap-4">
                    <FormField control={form.control} name="lengthCm" render={({ field }) => (<FormItem><FormLabel>Length (cm)</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>)} />
                    <FormField control={form.control} name="widthCm" render={({ field }) => (<FormItem><FormLabel>Width (cm)</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>)} />
                    <FormField control={form.control} name="heightCm" render={({ field }) => (<FormItem><FormLabel>Height (cm)</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>)} />
                  </div>
                  <p className="text-xs text-muted-foreground pt-2">Delivery cost and eligible routes depend on parcel size and weight.</p>
                </motion.div>
              )}
              {currentStep === 2 && (
                <motion.div
                  key="step2"
                  initial={{ opacity: 0, x: 50 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -50 }}
                  transition={{ duration: 0.3 }}
                  className="space-y-4"
                >
                  <FormField control={form.control} name="pickupLocation" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Pickup Location</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl><SelectTrigger><SelectValue placeholder={`Select a ${deliveryMode} pickup point`} /></SelectTrigger></FormControl>
                        <SelectContent>
                          {mockRoutes[deliveryMode!]?.map(route => <SelectItem key={route.name} value={route.name}>{route.name}</SelectItem>)}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="dropLocation" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Drop-off Location</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl><SelectTrigger><SelectValue placeholder={`Select a ${deliveryMode} drop-off point`} /></SelectTrigger></FormControl>
                        <SelectContent>
                          {mockRoutes[deliveryMode!]?.map(route => <SelectItem key={route.name} value={route.name}>{route.name}</SelectItem>)}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )} />
                </motion.div>
              )}
              {currentStep === 3 && (
                <motion.div
                  key="step3"
                  initial={{ opacity: 0, x: 50 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -50 }}
                  transition={{ duration: 0.3 }}
                  className="space-y-4 text-sm"
                >
                    <div className="space-y-2 rounded-lg border p-4">
                      <div className="flex justify-between"><span className="text-muted-foreground">Delivery Mode</span><span className="font-medium">{getValues('deliveryMode')}</span></div>
                      <div className="flex justify-between"><span className="text-muted-foreground">Parcel</span><span className="font-medium">{getValues('parcelName')}</span></div>
                      <div className="flex justify-between"><span className="text-muted-foreground">Weight</span><span className="font-medium">{getValues('weightKg')} kg</span></div>
                      <div className="flex justify-between"><span className="text-muted-foreground">Dimensions</span><span className="font-medium">{getValues('lengthCm')}x{getValues('widthCm')}x{getValues('heightCm')} cm</span></div>
                      <div className="flex justify-between"><span className="text-muted-foreground">Pickup Point</span><span className="font-medium">{getValues('pickupLocation')}</span></div>
                      <div className="flex justify-between"><span className="text-muted-foreground">Drop Point</span><span className="font-medium">{getValues('dropLocation')}</span></div>
                    </div>
                    <div className="space-y-2 rounded-lg border bg-accent/20 p-4">
                      <div className="flex justify-between font-semibold"><span className="text-muted-foreground flex items-center gap-2"><Wand2 className="w-4 h-4 text-primary"/>Estimated Cost</span>
                        {isEstimating ? <Loader2 className="h-4 w-4 animate-spin"/> : <span className="font-bold text-lg text-primary">{cost ? `${cost.currency} ${cost.estimatedCost.toFixed(2)}` : 'N/A'}</span>}
                      </div>
                      <div className="flex justify-between"><span className="text-muted-foreground">Est. Delivery Time</span><span className="font-medium">{deliveryMode === 'Intercity' ? '2-4 hours' : '30-60 mins'}</span></div>
                    </div>
                </motion.div>
              )}
               {currentStep === 4 && (
                <motion.div
                  key="step4"
                  initial={{ opacity: 0, x: 50 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -50 }}
                  transition={{ duration: 0.3 }}
                  className="flex flex-col items-center justify-center text-center space-y-4 p-8"
                >
                  <CheckCircle className="h-16 w-16 text-green-500" />
                  <p className="text-lg font-semibold">Your One-Time Password (OTP)</p>
                  <div className="text-4xl font-bold tracking-widest text-primary bg-primary/10 px-6 py-3 rounded-lg">
                    {otp}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </form>
        </Form>
      </CardContent>
      <CardFooter className="flex justify-between">
        {currentStep > 0 && currentStep < steps.length - 1 && (
          <Button variant="outline" onClick={prevStep}>
            <ArrowLeft />
            Back
          </Button>
        )}
        <div className={cn(currentStep === 0 && "w-full", currentStep === 4 && "w-full")}>
          {currentStep < steps.length - 3 && (
            <Button onClick={nextStep} className={cn(currentStep === 0 && "w-full")}>
              Next
              <ArrowRight />
            </Button>
          )}
          {currentStep === steps.length - 3 && (
            <Button onClick={nextStep} disabled={isEstimating}>
              {isEstimating ? <><Loader2 className="animate-spin" /> Estimating Cost...</> : <>Confirm Route <ArrowRight/></>}
            </Button>
          )}
          {currentStep === steps.length - 2 && (
            <Button onClick={generateOtp}>
              Confirm & Generate OTP
              <Sparkles />
            </Button>
          )}
           {currentStep === steps.length - 1 && (
            <Button onClick={finishFlow} className="w-full">
              Done
              <CheckCircle />
            </Button>
          )}
        </div>
      </CardFooter>
    </Card>
  );
}
