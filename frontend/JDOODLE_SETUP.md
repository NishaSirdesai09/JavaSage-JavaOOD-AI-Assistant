# JDoodle API Setup Instructions

## Quick Setup (5 minutes)

### 1. Sign up for JDoodle API

1. Go to https://www.jdoodle.com/compiler-api
2. Click "Sign Up" (top right)
3. Fill in your details
4. Verify your email
5. Go to "My Account" → "API" section
6. Copy your **Client ID** and **Client Secret**

### 2. Configure Environment Variables

Create a file `frontend/.env` with the following content:

```bash
VITE_JDOODLE_CLIENT_ID=your_client_id_here
VITE_JDOODLE_SECRET=your_secret_here
```

Replace `your_client_id_here` and `your_secret_here` with your actual credentials.

### 3. Restart the Development Server

```bash
cd frontend
npm run dev
```

## Free Tier Limits

- **200 API calls per day**
- **10 seconds max execution time**
- **All major Java versions supported**

## Pricing (if you need more)

- **$7/month**: 2,000 calls/day
- **$14/month**: 5,000 calls/day
- **Custom**: Contact JDoodle

## Testing

1. Start a chat with the bot
2. Ask: "Show me an example of inheritance in Java"
3. Click the **"Run Code"** button below the code block
4. See the output!

## Troubleshooting

### "Execution failed" error
- Check your API credentials are correct
- Make sure you haven't exceeded the daily limit (200 calls)
- Check your internet connection

### Code doesn't compile
- JDoodle expects a complete, runnable Java program
- Make sure you have a `main` method
- Check for syntax errors

### Rate limit exceeded
- Free tier: 200 calls/day
- Upgrade your plan or wait until tomorrow
- Cached responses don't count toward the limit

## Example Working Code

```java
public class Main {
    public static void main(String[] args) {
        System.out.println("Hello from Java OOD AI Assistant!");
        
        Animal animal = new Animal("Generic");
        animal.eat();
        
        Dog dog = new Dog("Buddy", "Golden Retriever");
        dog.eat();
        dog.bark();
    }
}

class Animal {
    String name;
    
    public Animal(String name) {
        this.name = name;
    }
    
    public void eat() {
        System.out.println(name + " is eating.");
    }
}

class Dog extends Animal {
    String breed;
    
    public Dog(String name, String breed) {
        super(name);
        this.breed = breed;
    }
    
    @Override
    public void eat() {
        System.out.println(name + " (" + breed + ") is eating dog food!");
    }
    
    public void bark() {
        System.out.println(name + " is barking!");
    }
}
```

## Next Steps

Once this is working, you can:
- Add test case support
- Show compilation errors separately
- Add execution time metrics
- Cache common examples
- Add "Edit & Run" functionality

## Support

- JDoodle Docs: https://docs.jdoodle.com/
- API Status: https://status.jdoodle.com/

