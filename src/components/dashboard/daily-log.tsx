'use client';

import { useState, useRef } from 'react';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { PlusCircle, Trash2, Camera, Loader, ChefHat } from 'lucide-react';
import { format } from 'date-fns';
import {
  useFirebase,
  addDocumentNonBlocking,
  deleteDocumentNonBlocking,
  useMemoFirebase,
} from '@/firebase';
import { collection, doc } from 'firebase/firestore';

import type { LoggedFood, FoodItem } from '@/lib/types';
import { identifyFoodAction } from '@/lib/actions';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';

const logSchema = z.object({
  name: z.string().min(1, 'Food name is required.'),
  quantity: z.string().min(1, 'Quantity is required.'),
  calories: z.coerce.number().min(0, 'Calories must be a positive number.'),
  protein: z.coerce.number().min(0, 'Protein must be a positive number.'),
  carbs: z.coerce.number().min(0, 'Carbs must be a positive number.'),
  fat: z.coerce.number().min(0, 'Fat must be a positive number.'),
  preparation: z.string().optional(),
});

type LogFormValues = z.infer<typeof logSchema>;

interface DailyLogProps {
  log: LoggedFood[] | null;
}

const MAX_IMAGE_DIMENSION = 1024; // Max width/height of 1024px
const IMAGE_QUALITY = 0.7; // 70% quality JPEG

const compressImage = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target?.result as string;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let { width, height } = img;

        if (width > height) {
          if (width > MAX_IMAGE_DIMENSION) {
            height = Math.round((height * MAX_IMAGE_DIMENSION) / width);
            width = MAX_IMAGE_DIMENSION;
          }
        } else {
          if (height > MAX_IMAGE_DIMENSION) {
            width = Math.round((width * MAX_IMAGE_DIMENSION) / height);
            height = MAX_IMAGE_DIMENSION;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          return reject(new Error('Could not get canvas context'));
        }
        ctx.drawImage(img, 0, 0, width, height);

        resolve(canvas.toDataURL('image/jpeg', IMAGE_QUALITY));
      };
      img.onerror = (error) => reject(error);
    };
    reader.onerror = (error) => reject(error);
  });
};


export function DailyLog({ log }: DailyLogProps) {
  const [isIdentifying, setIsIdentifying] = useState(false);
  const [identifiedFoods, setIdentifiedFoods] = useState<FoodItem[]>([]);
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { firestore, user } = useFirebase();

  const foodLogsRef = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null;
    return collection(firestore, 'users', user.uid, 'foodLogs');
  }, [firestore, user?.uid]);

  const form = useForm<LogFormValues>({
    resolver: zodResolver(logSchema),
    defaultValues: {
      name: '',
      quantity: '',
      calories: 0,
      protein: 0,
      carbs: 0,
      fat: 0,
      preparation: '',
    },
  });

  const handleImageUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsIdentifying(true);
    form.reset();

    try {
      const dataUri = await compressImage(file);
      const { data, error } = await identifyFoodAction(dataUri);

      if (error || !data || !data.foodItems || data.foodItems.length === 0) {
        toast({
          variant: 'destructive',
          title: 'Identification Failed',
          description: error || "We couldn't identify any food in the image.",
        });
      } else if (data.foodItems.length === 1) {
        const food = data.foodItems[0];
        form.setValue('name', food.name);
        form.setValue('calories', food.calories);
        form.setValue('protein', food.protein);
        form.setValue('carbs', food.carbs);
        form.setValue('fat', food.fat);
        form.setValue('quantity', '1 serving');
        toast({
          title: 'Food Identified!',
          description: `We've filled in the details for ${food.name}. Please review and log.`,
        });
      } else {
        setIdentifiedFoods(data.foodItems);
      }
    } catch (err) {
       toast({
          variant: 'destructive',
          title: 'Image Processing Failed',
          description: 'There was an error processing your image. Please try again.',
        });
        console.error(err);
    } finally {
      setIsIdentifying(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleLogIdentifiedFood = (food: FoodItem) => {
     if (!foodLogsRef || !user?.uid) return;
    const todayStr = format(new Date(), 'yyyy-MM-dd');
    const newLogEntry: Omit<LoggedFood, 'id'> = {
      userId: user.uid,
      date: todayStr,
      name: food.name,
      quantity: '1 serving',
      calories: food.calories,
      protein: food.protein,
      carbs: food.carbs,
      fat: food.fat,
      preparation: 'Identified from image',
    };
    addDocumentNonBlocking(foodLogsRef, newLogEntry);
    setIdentifiedFoods((prev) => prev.filter((f) => f.name !== food.name));
    toast({
      title: 'Food Logged',
      description: `${food.name} has been added to your daily log.`,
    });
  };

  const onSubmit: SubmitHandler<LogFormValues> = (data) => {
    if (!foodLogsRef || !user?.uid) return;
    const todayStr = format(new Date(), 'yyyy-MM-dd');
    const newLogEntry: Omit<LoggedFood, 'id'> = {
      userId: user.uid,
      date: todayStr,
      ...data,
      preparation: data.preparation || 'N/A',
    };
    addDocumentNonBlocking(foodLogsRef, newLogEntry);
    form.reset();
    toast({
      title: 'Food Logged',
      description: `${data.name} has been added to your daily log.`,
    });
  };

  const deleteItem = (id: string) => {
    if (!firestore || !user?.uid) return;
    const docRef = doc(firestore, 'users', user.uid, 'foodLogs', id);
    deleteDocumentNonBlocking(docRef);
    toast({
      title: 'Item Removed',
      description: 'The food item has been removed from your log.',
      variant: 'destructive',
    });
  };

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Daily Food Log</CardTitle>
          <CardDescription>
            Add the food you've eaten today. You can also upload a photo to
            automatically identify the food.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="mb-6">
              <div className="mb-4">
                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  className="hidden"
                  ref={fileInputRef}
                  onChange={handleImageUpload}
                  disabled={isIdentifying}
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isIdentifying}
                  className="w-full sm:w-auto"
                >
                  {isIdentifying ? (
                    <Loader className="animate-spin" />
                  ) : (
                    <Camera />
                  )}
                  {isIdentifying ? 'Identifying Food...' : 'Log with Photo'}
                </Button>
              </div>
              <div className="grid grid-cols-1 gap-4 mb-4 sm:grid-cols-2 md:grid-cols-3">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem className="sm:col-span-2 md:col-span-1">
                      <FormLabel>Food Name</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Apple" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="quantity"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Quantity</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., 1 medium" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="calories"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Calories</FormLabel>
                      <FormControl>
                        <Input type="number" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="preparation"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Preparation</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Raw" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="protein"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Protein (g)</FormLabel>
                      <FormControl>
                        <Input type="number" {...field} />
                      </FormControl>
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="carbs"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Carbs (g)</FormLabel>
                      <FormControl>
                        <Input type="number" {...field} />
                      </FormControl>
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="fat"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Fat (g)</FormLabel>
                      <FormControl>
                        <Input type="number" {...field} />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>
              <Button
                type="submit"
                className="w-full sm:w-auto"
                disabled={isIdentifying}
              >
                <PlusCircle />
                Add to Log
              </Button>
            </form>
          </Form>

          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Food</TableHead>
                  <TableHead>Qty</TableHead>
                  <TableHead>Preparation</TableHead>
                  <TableHead className="text-right">Calories</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {log && log.length > 0 ? (
                  log.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell className="font-medium">{item.name}</TableCell>
                      <TableCell>{item.quantity}</TableCell>
                      <TableCell>{item.preparation}</TableCell>
                      <TableCell className="text-right">
                        {item.calories}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => deleteItem(item.id)}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center">
                      No food logged for today.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
      <Dialog
        open={identifiedFoods.length > 0}
        onOpenChange={() => setIdentifiedFoods([])}
      >
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Identified Foods</DialogTitle>
            <DialogDescription>
              We found multiple items in your photo. Click &apos;Log&apos; to add
              them to your daily log.
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-4 py-4">
            {identifiedFoods.map((food, index) => (
              <div
                key={index}
                className="flex items-center justify-between rounded-md border p-2"
              >
                <div>
                  <h4 className="font-semibold">{food.name}</h4>
                  <p className="text-sm text-muted-foreground">
                    {food.calories} kcal, P: {food.protein}g, C: {food.carbs}g,
                    F: {food.fat}g
                  </p>
                </div>
                <Button size="sm" onClick={() => handleLogIdentifiedFood(food)}>
                  <ChefHat /> Log
                </Button>
              </div>
            ))}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIdentifiedFoods([])}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
