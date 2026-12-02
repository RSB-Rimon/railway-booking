import express, { type Express, type Request, type Response } from 'express';
export const availabilityRouter = express.Router();

availabilityRouter.get('/', (req:Request, res:Response) => {
  res.send('Server is Aviable and comming by rail road');
});

availabilityRouter.get('/events', (req,res)=>{
    res.send({massage:"tom tom bom bom life is hell"})
})

// mount the router on an app
